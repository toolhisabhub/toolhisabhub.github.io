
/* ==========================================
   TOOLHISABHUB - ELECTRONIC INVOICE DRAFT
========================================== */


// 1. GET HTML ELEMENTS

const form = document.getElementById("einvoiceForm");

const itemsContainer =
    document.getElementById("itemsContainer");

const addItemBtn =
    document.getElementById("addItemBtn");

const taxRateInput =
    document.getElementById("taxRate");

const resultBox =
    document.getElementById("resultBox");

const jsonPreview =
    document.getElementById("jsonPreview");

const invoiceError =
    document.getElementById("invoiceError");

const resultStatus =
    document.getElementById("resultStatus");

const copyJsonBtn =
    document.getElementById("copyJsonBtn");

const downloadJsonBtn =
    document.getElementById("downloadJsonBtn");


// 2. APPLICATION STATE

const MAX_ITEMS = 30;

let generatedJSON = "";


// 3. HELPER FUNCTIONS

function getValue(id) {
    return document.getElementById(id).value.trim();
}

function setText(id, text) {
    document.getElementById(id).textContent = text;
}

function money(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);
}

function roundMoney(value) {
    return Math.round((value + Number.EPSILON) * 100) / 100;
}


// 4. CLEAR OLD GENERATED RESULT

function clearResult() {

    generatedJSON = "";

    jsonPreview.value = "";

    resultStatus.textContent = "";

    invoiceError.textContent = "";

    resultBox.classList.add("d-none");

}


// 5. ADD AN INVOICE ITEM

function addItem(
    description = "",
    quantity = "1",
    rate = "0"
) {

    if (itemsContainer.children.length >= MAX_ITEMS) {

        invoiceError.textContent =
            "Maximum 30 invoice items allowed.";

        return;
    }

    const card = document.createElement("div");

    card.className = "invoice-item";

    // Only fixed HTML markup is inserted here.
    card.innerHTML = `
        <h3 class="item-title">Invoice Item</h3>

        <div class="mb-3">
            <label class="form-label">
                Product / Service *
            </label>
            <input
                class="form-control item-description"
                type="text"
                maxlength="150"
                placeholder="Product or service"
                required>
        </div>

        <div class="row">
            <div class="col-md-6 mb-3">
                <label class="form-label">
                    Quantity *
                </label>
                <input
                    class="form-control item-qty"
                    type="number"
                    min="0.01"
                    step="any"
                    required>
            </div>

            <div class="col-md-6 mb-3">
                <label class="form-label">
                    Unit Rate (INR) *
                </label>
                <input
                    class="form-control item-rate"
                    type="number"
                    min="0"
                    step="any"
                    required>
            </div>
        </div>

        <div class="mb-3">
            <span class="item-amount">₹0.00</span>
        </div>

        <button
            type="button"
            class="btn btn-outline-danger
                   btn-sm remove-item">
            Remove Item
        </button>
    `;

    card.querySelector(".item-description").value =
        description;

    card.querySelector(".item-qty").value =
        quantity;

    card.querySelector(".item-rate").value =
        rate;


    // Calculate whenever an item changes
    card.querySelectorAll("input").forEach(
        function(input) {

            input.addEventListener(
                "input",
                calculateTotals
            );

        }
    );


    // Remove this item
    card.querySelector(".remove-item")
        .addEventListener(
            "click",
            function() {

                if (itemsContainer.children.length <= 1) {

                    invoiceError.textContent =
                        "At least one item is required.";

                    return;
                }

                card.remove();

                calculateTotals();

            }
        );

    itemsContainer.appendChild(card);

    calculateTotals();

}


// 6. ADD ITEM BUTTON

addItemBtn.addEventListener(
    "click",
    function() {
        addItem();
    }
);


// 7. READ ALL ITEM DATA

function readItems() {

    const cards = Array.from(
        itemsContainer.querySelectorAll(".invoice-item")
    );

    return cards.map(function(card, index) {

        const description = card.querySelector(
            ".item-description"
        ).value.trim();

        const qtyText = card.querySelector(
            ".item-qty"
        ).value.trim();

        const rateText = card.querySelector(
            ".item-rate"
        ).value.trim();

        const quantity = Number(qtyText);

        const unitRate = Number(rateText);

        const valid =
            description !== "" &&
            qtyText !== "" &&
            rateText !== "" &&
            Number.isFinite(quantity) &&
            Number.isFinite(unitRate) &&
            quantity > 0 &&
            unitRate >= 0;

        const amount = valid
            ? roundMoney(quantity * unitRate)
            : 0;

        return {
            lineNumber: index + 1,
            description,
            quantity,
            unitRate,
            amount,
            valid,
            card
        };

    });

}


// 8. CALCULATE TOTALS

function calculateTotals() {

    clearResult();

    const items = readItems();

    let subtotal = 0;

    items.forEach(function(item) {

        subtotal += item.amount;

        item.card.querySelector(".item-amount")
            .textContent = money(item.amount);

    });

    subtotal = roundMoney(subtotal);

    const taxText = taxRateInput.value.trim();

    const taxRate = Number(taxText);

    const validTax =
        taxText !== "" &&
        Number.isFinite(taxRate) &&
        taxRate >= 0 &&
        taxRate <= 100;

    const taxAmount = validTax
        ? roundMoney(subtotal * taxRate / 100)
        : 0;

    const grandTotal = roundMoney(
        subtotal + taxAmount
    );

    setText("subtotalValue", money(subtotal));

    setText("taxValue", money(taxAmount));

    setText("grandTotalValue", money(grandTotal));

    return {
        items,
        subtotal,
        taxRate,
        validTax,
        taxAmount,
        grandTotal
    };

}


// 9. VALIDATE INVOICE

function validateInvoice(data) {

    if (
        !getValue("invoiceNumber") ||
        !getValue("invoiceDate") ||
        !getValue("sellerName") ||
        !getValue("buyerName")
    ) {

        return "Complete invoice number, date, " +
               "seller name and buyer name.";
    }

    // Optional GSTIN fields: basic length check only
    const sellerGSTIN = getValue("sellerGSTIN");

    const buyerGSTIN = getValue("buyerGSTIN");

    if (
        (sellerGSTIN && sellerGSTIN.length !== 15) ||
        (buyerGSTIN && buyerGSTIN.length !== 15)
    ) {

        return "If entered, GSTIN must contain " +
               "15 characters. This does not " +
               "verify GSTIN authenticity.";
    }

    if (!data.validTax) {

        return "Generic tax rate must be " +
               "between 0 and 100%.";
    }

    if (
        data.items.length === 0 ||
        data.items.some(item => !item.valid)
    ) {

        return "Enter valid item descriptions, " +
               "positive quantities and rates.";
    }

    if (
        !Number.isFinite(data.subtotal) ||
        !Number.isFinite(data.taxAmount) ||
        !Number.isFinite(data.grandTotal)
    ) {

        return "Invoice total is invalid.";
    }

    if (data.grandTotal > 1000000000000) {

        return "Invoice amount is too large " +
               "for this demo tool.";
    }

    return "";
}


// 10. BUILD ELECTRONIC INVOICE OBJECT

function buildInvoice(data) {

    return {

        documentType: "electronic-invoice-draft",

        schemaVersion: "toolhisabhub-draft-1.0",

        registrationStatus: "NOT_IRP_REGISTERED",

        disclaimer:
            "This is not official GST INV-01 JSON. " +
            "No IRN or signed QR code has been issued.",

        invoice: {

            number: getValue("invoiceNumber"),

            date: getValue("invoiceDate"),

            currency: "INR"

        },

        seller: {

            name: getValue("sellerName"),

            gstin: getValue("sellerGSTIN").toUpperCase(),

            address: getValue("sellerAddress")

        },

        buyer: {

            name: getValue("buyerName"),

            gstin: getValue("buyerGSTIN").toUpperCase(),

            address: getValue("buyerAddress")

        },

        items: data.items.map(function(item) {

            return {

                lineNumber: item.lineNumber,

                description: item.description,

                quantity: item.quantity,

                unitRate: item.unitRate,

                amount: item.amount

            };

        }),

        totals: {

            subtotal: data.subtotal,

            genericTaxRatePercent: data.taxRate,

            genericTaxAmount: data.taxAmount,

            grandTotal: data.grandTotal

        },

        notes: getValue("notes")

    };

}


// 11. GENERATE JSON

form.addEventListener(
    "submit",
    function(event) {

        event.preventDefault();

        const data = calculateTotals();

        const error = validateInvoice(data);

        if (error) {

            invoiceError.textContent = error;

            return;
        }

        const invoiceObject = buildInvoice(data);

        // Convert JavaScript object to readable JSON
        generatedJSON = JSON.stringify(
            invoiceObject,
            null,
            2
        );

        jsonPreview.value = generatedJSON;

        resultBox.classList.remove("d-none");

        resultStatus.textContent =
            "Draft JSON generated successfully.";

        resultBox.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    }
);


// 12. COPY GENERATED JSON

copyJsonBtn.addEventListener(
    "click",
    async function() {

        if (!generatedJSON) {
            return;
        }

        try {

            await navigator.clipboard.writeText(
                generatedJSON
            );

            resultStatus.textContent =
                "JSON copied to clipboard.";

        } catch (error) {

            // Manual selection fallback
            jsonPreview.focus();

            jsonPreview.select();

            resultStatus.textContent =
                "Clipboard permission unavailable. " +
                "JSON selected; press Ctrl+C to copy.";

        }

    }
);


// 13. DOWNLOAD JSON FILE

downloadJsonBtn.addEventListener(
    "click",
    function() {

        if (!generatedJSON) {
            return;
        }

        // Build JSON file in browser
        const blob = new Blob(
            [generatedJSON],
            {
                type: "application/json;charset=utf-8"
            }
        );

        const url = URL.createObjectURL(blob);

        // Make filename safe
        const invoiceNumber = getValue("invoiceNumber")
            .replace(/[^a-zA-Z0-9_-]/g, "-")
            .slice(0, 60) || "invoice";

        const link = document.createElement("a");

        link.href = url;

        link.download =
            "draft-electronic-invoice-" +
            invoiceNumber + ".json";

        document.body.appendChild(link);

        link.click();

        link.remove();

        // Release temporary URL
        setTimeout(function() {

            URL.revokeObjectURL(url);

        }, 60000);

        resultStatus.textContent =
            "Draft JSON download requested.";

    }
);


// 14. REFRESH TOTALS WHEN TAX CHANGES

taxRateInput.addEventListener(
    "input",
    calculateTotals
);


// 15. INVALIDATE JSON WHEN FORM CHANGES

form.addEventListener(
    "input",
    function(event) {

        // Item and tax changes already recalculate.
        if (
            !event.target.closest(".invoice-item") &&
            event.target !== taxRateInput
        ) {

            clearResult();

        }

    }
);


// 16. SET TODAY'S DATE

function setTodayDate() {

    const date = new Date();

    const year = date.getFullYear();

    const month = String(
        date.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        date.getDate()
    ).padStart(2, "0");

    document.getElementById(
        "invoiceDate"
    ).value = year + "-" + month + "-" + day;

}


// 17. INITIALIZE PAGE

setTodayDate();

addItem("Website Development", "1", "10000");

calculateTotals();
