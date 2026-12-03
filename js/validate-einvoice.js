
/* ==========================================
   TOOLHISABHUB - VALIDATE E-INVOICE DRAFT
========================================== */


// 1. SELECT HTML ELEMENTS

const jsonFile =
    document.getElementById("jsonFile");

const jsonInput =
    document.getElementById("jsonInput");

const validateBtn =
    document.getElementById("validateBtn");

const clearBtn =
    document.getElementById("clearBtn");

const appError =
    document.getElementById("appError");

const resultSection =
    document.getElementById("resultSection");

const summaryBox =
    document.getElementById("summaryBox");

const resultTitle =
    document.getElementById("resultTitle");

const resultSubtitle =
    document.getElementById("resultSubtitle");

const passedCount =
    document.getElementById("passedCount");

const errorCount =
    document.getElementById("errorCount");

const warningCount =
    document.getElementById("warningCount");

const checksContainer =
    document.getElementById("checksContainer");

const downloadReportBtn =
    document.getElementById("downloadReportBtn");


// 2. APPLICATION SETTINGS

const MAX_JSON_BYTES = 1024 * 1024;

const MAX_ITEMS = 100;

const ALLOWED_DOCUMENT_TYPES = [
    "electronic-invoice-draft",
    "pdf-invoice-to-electronic-draft"
];

const SCHEMA_VERSION =
    "toolhisabhub-draft-1.0";

const MONEY_TOLERANCE = 0.01;

let latestReport = null;


// 3. HELPER FUNCTIONS

function isObject(value) {

    return (
        value !== null &&
        typeof value === "object" &&
        !Array.isArray(value)
    );

}

function nonEmptyString(value) {

    return (
        typeof value === "string" &&
        value.trim().length > 0
    );

}

function validMoneyNumber(value) {

    return (
        typeof value === "number" &&
        Number.isFinite(value) &&
        value >= 0 &&
        value <= 1000000000000
    );

}

function validPercent(value) {

    return (
        typeof value === "number" &&
        Number.isFinite(value) &&
        value >= 0 &&
        value <= 100
    );

}

function roundMoney(value) {

    return Math.round(
        (value + Number.EPSILON) * 100
    ) / 100;

}

function amountsMatch(actual, expected) {

    return (
        validMoneyNumber(actual) &&
        Number.isFinite(expected) &&
        Math.abs(actual - expected) <=
            MONEY_TOLERANCE + 0.0000001
    );

}

function validDate(value) {

    if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        return false;
    }

    const date = new Date(
        value + "T00:00:00Z"
    );

    return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
    );

}


// 4. CLEAR OLD REPORT

function clearResult() {

    latestReport = null;

    resultSection.classList.add("d-none");

    checksContainer.replaceChildren();

    appError.textContent = "";

}


// 5. VALIDATION RESULT COLLECTOR

function createCollector() {

    const checks = [];

    function add(type, title, message) {

        checks.push({
            type,
            title,
            message
        });

    }

    function check(
        condition,
        title,
        errorMessage,
        successMessage
    ) {

        add(
            condition ? "pass" : "error",
            title,
            condition
                ? successMessage
                : errorMessage
        );

        return condition;

    }

    return {
        checks,
        add,
        check
    };

}


// 6. CHECK GSTIN FORMAT ONLY

function checkGSTIN(
    gstin,
    label,
    collector
) {

    if (
        gstin === undefined ||
        gstin === null ||
        gstin === ""
    ) {

        collector.add(
            "warning",
            label,
            "GSTIN is not supplied. " +
            "The draft schema allows this, " +
            "but an official tax invoice may " +
            "require additional information."
        );

        return;
    }

    const gstinPattern =
        /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

    const valid =
        typeof gstin === "string" &&
        gstinPattern.test(gstin.toUpperCase());

    if (valid) {

        collector.add(
            "warning",
            label,
            "GSTIN resembles the expected " +
            "format, but registration and " +
            "authenticity are NOT verified."
        );

    } else {

        collector.add(
            "error",
            label,
            "GSTIN has an invalid basic format."
        );

    }

}


// 7. CHECK INVOICE ITEMS

function validateItems(items, collector) {

    const isArray = Array.isArray(items);

    const validCount =
        isArray &&
        items.length > 0 &&
        items.length <= MAX_ITEMS;

    if (!collector.check(
        validCount,
        "Invoice Items",
        "Expected 1 to 100 items in an array.",
        items.length + " item(s) found."
    )) {

        return null;

    }

    let subtotal = 0;

    let allValid = true;

    items.forEach(function(item, index) {

        const label = "Item " + (index + 1);

        if (!isObject(item)) {

            collector.add(
                "error",
                label,
                "Item must be a JSON object."
            );

            allValid = false;

            return;
        }

        const validLineNumber =
            item.lineNumber === index + 1;

        const validDescription =
            nonEmptyString(item.description);

        const validQuantity =
            typeof item.quantity === "number" &&
            Number.isFinite(item.quantity) &&
            item.quantity > 0 &&
            item.quantity <= 1000000000;

        const validRate =
            validMoneyNumber(item.unitRate);

        const validAmount =
            validMoneyNumber(item.amount);

        const expectedAmount =
            validQuantity && validRate
                ? roundMoney(
                    item.quantity * item.unitRate
                )
                : NaN;

        const correctAmount =
            validAmount &&
            amountsMatch(
                item.amount,
                expectedAmount
            );

        const valid =
            validLineNumber &&
            validDescription &&
            validQuantity &&
            validRate &&
            correctAmount;

        collector.check(
            valid,
            label,
            "Check line number, description, " +
            "quantity, rate and item amount.",
            "Item information and amount match."
        );

        if (!valid) {

            allValid = false;

        } else {

            subtotal += expectedAmount;

        }

    });

    if (!allValid) {
        return null;
    }

    return roundMoney(subtotal);

}


// 8. VALIDATE COMPLETE DRAFT JSON

function validateDraft(invoice) {

    const collector = createCollector();

    const { check, add, checks } = collector;


    // Root object
    if (!check(
        isObject(invoice),
        "JSON Root",
        "JSON root must be an object.",
        "JSON root is an object."
    )) {

        return checks;

    }


    // Supported document type
    const correctType =
        ALLOWED_DOCUMENT_TYPES.includes(
            invoice.documentType
        );

    const correctVersion =
        invoice.schemaVersion === SCHEMA_VERSION;

    const supported =
        correctType && correctVersion;

    if (!check(
        supported,
        "Supported Draft Schema",
        "Only ToolHisabHub Step 32/33 " +
        "draft JSON version 1.0 is supported. " +
        "Official INV-01 JSON is not validated here.",
        "Recognized ToolHisabHub draft format."
    )) {

        return checks;

    }


    // Registration status
    check(
        invoice.registrationStatus ===
            "NOT_IRP_REGISTERED",
        "Draft Registration Status",
        "Expected NOT_IRP_REGISTERED. " +
        "This checker cannot establish " +
        "whether an invoice is officially registered.",
        "Document is marked as not IRP registered."
    );


    // Invoice details
    const details = invoice.invoice;

    if (check(
        isObject(details),
        "Invoice Details",
        "Invoice details object is missing.",
        "Invoice details object exists."
    )) {

        check(
            nonEmptyString(details.number),
            "Invoice Number",
            "Invoice number is missing.",
            "Invoice number is present."
        );

        check(
            validDate(details.date),
            "Invoice Date",
            "Expected a valid YYYY-MM-DD date.",
            "Invoice date has a valid calendar format."
        );

        check(
            details.currency === "INR",
            "Invoice Currency",
            "This version supports INR only.",
            "Currency is INR."
        );

    }


    // Seller and buyer
    ["seller", "buyer"].forEach(
        function(role) {

            const party = invoice[role];

            const label =
                role === "seller"
                    ? "Seller"
                    : "Buyer";

            if (check(
                isObject(party),
                label + " Details",
                label + " object is missing.",
                label + " object exists."
            )) {

                check(
                    nonEmptyString(party.name),
                    label + " Name",
                    label + " name is missing.",
                    label + " name is present."
                );

                checkGSTIN(
                    party.gstin,
                    label + " GSTIN",
                    collector
                );

            }

        }
    );


    // Items subtotal
    const calculatedSubtotal =
        validateItems(
            invoice.items,
            collector
        );


    // Totals
    const totals = invoice.totals;

    if (!check(
        isObject(totals),
        "Invoice Totals",
        "Totals object is missing.",
        "Totals object exists."
    )) {

        return checks;

    }


    // Check subtotal against items
    if (calculatedSubtotal !== null) {

        check(
            amountsMatch(
                totals.subtotal,
                calculatedSubtotal
            ),
            "Subtotal Calculation",
            "Subtotal does not match item amounts.",
            "Subtotal matches all item amounts."
        );

    } else {

        add(
            "warning",
            "Subtotal Calculation",
            "Subtotal cross-check skipped " +
            "because one or more items are invalid."
        );

    }


    // Generic tax rate
    const taxRate =
        totals.genericTaxRatePercent;

    const rateValid = check(
        validPercent(taxRate),
        "Generic Tax Rate",
        "Tax rate must be a number " +
        "between 0 and 100.",
        "Generic tax rate is within 0-100%."
    );


    // Check tax amount
    if (
        calculatedSubtotal !== null &&
        rateValid
    ) {

        const expectedTax = roundMoney(
            calculatedSubtotal *
            taxRate / 100
        );

        check(
            amountsMatch(
                totals.genericTaxAmount,
                expectedTax
            ),
            "Tax Calculation",
            "Tax amount does not match " +
            "subtotal × generic tax rate.",
            "Tax amount matches calculation."
        );


        // Grand total
        const expectedTotal = roundMoney(
            calculatedSubtotal + expectedTax
        );

        check(
            amountsMatch(
                totals.grandTotal,
                expectedTotal
            ),
            "Grand Total Calculation",
            "Grand total does not match " +
            "subtotal + generic tax.",
            "Grand total matches calculation."
        );

    } else {

        add(
            "warning",
            "Tax & Grand Total Cross-Check",
            "Cannot recalculate totals " +
            "until item data and tax rate are valid."
        );

    }


    // Official verification disclaimer
    add(
        "warning",
        "Official GST / IRP Verification",
        "No IRP lookup, GSTIN authenticity " +
        "check, INV-01 compliance test, " +
        "cryptographic signature verification " +
        "or signed QR verification was performed."
    );

    return checks;

}


// 9. DISPLAY A CHECK CARD

function createCheckCard(checkData) {

    const card =
        document.createElement("div");

    card.className =
        "check-item " + checkData.type;

    const heading =
        document.createElement("strong");

    const symbol =
        checkData.type === "pass"
            ? "PASS"
            : checkData.type === "error"
                ? "ERROR"
                : "ADVISORY";

    heading.textContent =
        symbol + " — " + checkData.title;

    const description =
        document.createElement("p");

    description.textContent =
        checkData.message;

    card.appendChild(heading);

    card.appendChild(description);

    return card;

}


// 10. DISPLAY COMPLETE REPORT

function renderReport(checks) {

    const passed = checks.filter(
        item => item.type === "pass"
    ).length;

    const errors = checks.filter(
        item => item.type === "error"
    ).length;

    const warnings = checks.filter(
        item => item.type === "warning"
    ).length;

    const success = errors === 0;


    passedCount.textContent = passed;
    errorCount.textContent = errors;
    warningCount.textContent = warnings;


    summaryBox.classList.remove(
        "success",
        "failure"
    );

    summaryBox.classList.add(
        success ? "success" : "failure"
    );


    resultTitle.textContent = success
        ? "Local Draft Checks Passed"
        : "Draft Validation Found Errors";

    resultSubtitle.textContent =
        passed + " passed, " +
        errors + " errors, " +
        warnings + " advisories. " +
        "Official IRP verification not performed.";


    // Render individual results
    checksContainer.replaceChildren();

    checks.forEach(function(checkData) {

        checksContainer.appendChild(
            createCheckCard(checkData)
        );

    });


    // Save inspectable report
    latestReport = {

        reportType:
            "ToolHisabHub Draft Invoice Validation",

        scope:
            "Local structural and arithmetic checks only",

        officialIRPVerified: false,

        result: success
            ? "LOCAL_CHECKS_PASSED"
            : "LOCAL_CHECKS_FAILED",

        summary: {
            passed,
            errors,
            warnings
        },

        checks: checks

    };

    resultSection.classList.remove("d-none");

}


// 11. HANDLE FILE UPLOAD

jsonFile.addEventListener(
    "change",
    async function() {

        clearResult();

        const file = jsonFile.files[0];

        if (!file) {
            return;
        }

        if (
            file.size === 0 ||
            file.size > MAX_JSON_BYTES ||
            !file.name.toLowerCase().endsWith(".json")
        ) {

            appError.textContent =
                "Select a JSON file up to 1 MB.";

            jsonFile.value = "";

            return;

        }

        jsonInput.value = "";

        try {

            const content = await file.text();

            if (
                new Blob([content]).size >
                MAX_JSON_BYTES
            ) {

                throw new Error(
                    "JSON exceeds 1 MB."
                );

            }

            jsonInput.value = content;

        } catch (error) {

            appError.textContent =
                "Could not read the JSON file.";

        }

    }
);


// 12. VALIDATE JSON BUTTON

validateBtn.addEventListener(
    "click",
    function() {

        clearResult();

        const text = jsonInput.value.trim();

        if (!text) {

            appError.textContent =
                "Upload or paste invoice JSON.";

            return;

        }

        if (
            new Blob([text]).size >
            MAX_JSON_BYTES
        ) {

            appError.textContent =
                "JSON text exceeds 1 MB.";

            return;

        }

        let parsed;

        try {

            parsed = JSON.parse(text);

        } catch (error) {

            renderReport([
                {
                    type: "error",
                    title: "JSON Syntax",
                    message:
                        "Invalid JSON syntax. " +
                        error.message
                }
            ]);

            return;

        }


        // Include JSON syntax result
        const checks = [
            {
                type: "pass",
                title: "JSON Syntax",
                message: "JSON syntax is valid."
            }
        ];

        checks.push(
            ...validateDraft(parsed)
        );

        renderReport(checks);

    }
);


// 13. INVALIDATE REPORT AFTER TEXT EDIT

jsonInput.addEventListener(
    "input",
    clearResult
);


// 14. CLEAR ALL BUTTON

clearBtn.addEventListener(
    "click",
    function() {

        jsonFile.value = "";

        jsonInput.value = "";

        clearResult();

    }
);


// 15. DOWNLOAD VALIDATION REPORT

downloadReportBtn.addEventListener(
    "click",
    function() {

        if (!latestReport) {
            return;
        }

        const jsonText = JSON.stringify(
            latestReport,
            null,
            2
        );

        const blob = new Blob(
            [jsonText],
            {
                type: "application/json;charset=utf-8"
            }
        );

        const url =
            URL.createObjectURL(blob);

        const link =
            document.createElement("a");

        link.href = url;

        link.download =
            "ToolHisabHub-Validation-Report.json";

        document.body.appendChild(link);

        link.click();

        link.remove();

        setTimeout(function() {

            URL.revokeObjectURL(url);

        }, 60000);

    }
);
