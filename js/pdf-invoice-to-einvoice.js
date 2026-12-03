
/* ==========================================
   TOOLHISABHUB - PDF INVOICE TO DRAFT JSON
========================================== */


// 1. HTML ELEMENTS

const pdfInput = document.getElementById("pdfInput");

const extractBtn =
    document.getElementById("extractBtn");

const extractStatus =
    document.getElementById("extractStatus");

const textSection =
    document.getElementById("textSection");

const pdfInfo =
    document.getElementById("pdfInfo");

const extractedText =
    document.getElementById("extractedText");

const invoiceForm =
    document.getElementById("invoiceForm");

const itemsContainer =
    document.getElementById("itemsContainer");

const addItemBtn =
    document.getElementById("addItemBtn");

const taxRateInput =
    document.getElementById("taxRate");

const errorMessage =
    document.getElementById("errorMessage");

const resultSection =
    document.getElementById("resultSection");

const jsonOutput =
    document.getElementById("jsonOutput");

const resultStatus =
    document.getElementById("resultStatus");

const copyBtn =
    document.getElementById("copyBtn");

const downloadBtn =
    document.getElementById("downloadBtn");


// 2. PDF.JS WORKER

if (window.pdfjsLib) {

    pdfjsLib.GlobalWorkerOptions.workerSrc =
        "https://cdnjs.cloudflare.com/ajax/libs/" +
        "pdf.js/3.11.174/pdf.worker.min.js";

}


// 3. VARIABLES

const MAX_PDF_BYTES = 10 * 1024 * 1024;
const MAX_PAGES = 20;
const MAX_ITEMS = 30;

let selectedPDF = null;
let extractedPDFText = "";
let generatedJSON = "";
let processing = false;


// 4. HELPER FUNCTIONS

function getValue(id) {
    return document.getElementById(id).value.trim();
}

function setText(id, value) {
    document.getElementById(id).textContent = value;
}

function roundMoney(number) {
    return Math.round(
        (number + Number.EPSILON) * 100
    ) / 100;
}

function money(number) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(number);
}


// 5. CLEAR PREVIOUS JSON

function clearJSON() {

    generatedJSON = "";

    jsonOutput.value = "";

    resultStatus.textContent = "";

    resultSection.classList.add("d-none");

}


// 6. HANDLE PDF UPLOAD

pdfInput.addEventListener("change", function() {

    if (processing) {
        return;
    }

    selectedPDF = null;
    extractedPDFText = "";

    extractedText.value = "";

    textSection.classList.add("d-none");

    clearJSON();

    errorMessage.textContent = "";
    extractStatus.textContent = "";

    extractBtn.disabled = true;

    const file = pdfInput.files[0];

    if (!file) {
        return;
    }

    const validPDF =
        file.type === "application/pdf" ||
        file.name.toLowerCase().endsWith(".pdf");

    if (!validPDF) {

        errorMessage.textContent =
            "Please select a PDF file.";

        return;
    }

    if (
        file.size === 0 ||
        file.size > MAX_PDF_BYTES
    ) {

        errorMessage.textContent =
            "PDF must be under 10 MB.";

        return;
    }

    selectedPDF = file;

    extractBtn.disabled = false;

});


// 7. EXTRACT TEXT FROM PDF

async function extractPDFText() {

    if (processing || !selectedPDF) {
        return;
    }

    if (!window.pdfjsLib) {

        errorMessage.textContent =
            "PDF.js did not load. " +
            "Check internet connection.";

        return;
    }

    processing = true;

    pdfInput.disabled = true;
    extractBtn.disabled = true;

    extractBtn.textContent = "Extracting...";

    errorMessage.textContent = "";

    textSection.classList.add("d-none");

    clearJSON();

    let loadingTask = null;
    let pdfDocument = null;

    try {

        extractStatus.textContent =
            "Reading PDF...";

        const bytes = new Uint8Array(
            await selectedPDF.arrayBuffer()
        );

        loadingTask = pdfjsLib.getDocument({
            data: bytes
        });

        pdfDocument = await loadingTask.promise;

        if (
            pdfDocument.numPages < 1 ||
            pdfDocument.numPages > MAX_PAGES
        ) {

            throw new Error(
                "PDF must contain 1 to 20 pages."
            );

        }

        const pagesText = [];

        for (
            let number = 1;
            number <= pdfDocument.numPages;
            number++
        ) {

            extractStatus.textContent =
                "Extracting page " +
                number + " of " +
                pdfDocument.numPages;

            const page =
                await pdfDocument.getPage(number);

            const textContent =
                await page.getTextContent();

            const lines = [];

            let currentLine = "";
            let previousY = null;

            textContent.items.forEach(function(item) {

                if (typeof item.str !== "string") {
                    return;
                }

                const y = item.transform
                    ? item.transform[5]
                    : null;

                // Approximate line breaks.
                if (
                    previousY !== null &&
                    y !== null &&
                    Math.abs(y - previousY) > 3
                ) {

                    if (currentLine.trim()) {
                        lines.push(currentLine.trim());
                    }

                    currentLine = "";

                }

                currentLine += item.str + " ";

                if (y !== null) {
                    previousY = y;
                }

                if (item.hasEOL) {

                    lines.push(currentLine.trim());

                    currentLine = "";

                    previousY = null;

                }

            });

            if (currentLine.trim()) {
                lines.push(currentLine.trim());
            }

            pagesText.push(
                "--- PAGE " + number + " ---\n" +
                lines.join("\n")
            );

            page.cleanup();

        }

        extractedPDFText = pagesText.join("\n\n");

        extractedText.value = extractedPDFText;

        pdfInfo.textContent =
            "File: " + selectedPDF.name +
            " | Pages: " + pdfDocument.numPages;

        textSection.classList.remove("d-none");

        if (extractedPDFText.replace(
            /--- PAGE \d+ ---/g, ""
        ).trim() === "") {

            extractStatus.textContent =
                "No selectable text found. " +
                "This may be a scanned PDF. " +
                "OCR is not included.";

        } else {

            extractStatus.textContent =
                "Text extracted. Review it and " +
                "fill in the invoice fields below.";

        }

    } catch (error) {

        errorMessage.textContent =
            "Extraction failed: " +
            (error.message || "Invalid PDF.");

        extractStatus.textContent = "";

    } finally {

        if (pdfDocument) {

            await pdfDocument.destroy();

        } else if (loadingTask) {

            await loadingTask.destroy();

        }

        processing = false;

        pdfInput.disabled = false;

        extractBtn.disabled = !selectedPDF;

        extractBtn.textContent =
            "Extract PDF Text";

    }

}

extractBtn.addEventListener(
    "click",
    extractPDFText
);


// 8. ADD DYNAMIC INVOICE ITEM

function addItem(
    description = "",
    quantity = 1,
    rate = 0
) {

    if (
        itemsContainer.children.length >= MAX_ITEMS
    ) {

        errorMessage.textContent =
            "Maximum 30 items supported.";

        return;
    }

    const card = document.createElement("div");

    card.className = "invoice-item";

    // Fixed markup, no user HTML inserted.
    card.innerHTML = `
        <h4>Invoice Item</h4>

        <div class="mb-3">
            <label class="form-label">
                Description
            </label>

            <input type="text"
                   class="form-control item-name"
                   maxlength="150"
                   required>
        </div>

        <div class="row">

            <div class="col-md-6 mb-3">
                <label class="form-label">
                    Quantity
                </label>

                <input type="number"
                       class="form-control item-qty"
                       min="0.01"
                       step="any"
                       required>
            </div>

            <div class="col-md-6 mb-3">
                <label class="form-label">
                    Rate (₹)
                </label>

                <input type="number"
                       class="form-control item-rate"
                       min="0"
                       step="any"
                       required>
            </div>

        </div>

        <p class="item-total">₹0.00</p>

        <button type="button"
                class="btn btn-outline-danger
                       btn-sm remove-item">
            Remove Item
        </button>
    `;

    card.querySelector(".item-name").value =
        description;

    card.querySelector(".item-qty").value =
        quantity;

    card.querySelector(".item-rate").value =
        rate;

    card.querySelectorAll("input").forEach(
        function(input) {

            input.addEventListener(
                "input",
                calculateTotals
            );

        }
    );

    card.querySelector(".remove-item")
        .addEventListener(
            "click",
            function() {

                if (itemsContainer.children.length <= 1) {

                    errorMessage.textContent =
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

addItemBtn.addEventListener(
    "click",
    function() {
        addItem();
    }
);


// 9. READ ALL INVOICE ITEMS

function readItems() {

    const cards = Array.from(
        itemsContainer.querySelectorAll(".invoice-item")
    );

    return cards.map(function(card, index) {

        const description = card.querySelector(
            ".item-name"
        ).value.trim();

        const qtyInput = card.querySelector(
            ".item-qty"
        ).value.trim();

        const rateInput = card.querySelector(
            ".item-rate"
        ).value.trim();

        const quantity = Number(qtyInput);

        const rate = Number(rateInput);

        const valid =
            description !== "" &&
            qtyInput !== "" &&
            rateInput !== "" &&
            Number.isFinite(quantity) &&
            Number.isFinite(rate) &&
            quantity > 0 &&
            rate >= 0;

        const amount = valid
            ? roundMoney(quantity * rate)
            : 0;

        return {
            lineNumber: index + 1,
            description,
            quantity,
            rate,
            amount,
            valid,
            card
        };

    });

}


// 10. CALCULATE TOTALS

function calculateTotals() {

    clearJSON();

    const items = readItems();

    let subtotal = 0;

    items.forEach(function(item) {

        subtotal += item.amount;

        item.card.querySelector(".item-total")
            .textContent = money(item.amount);

    });

    subtotal = roundMoney(subtotal);

    const taxRaw = taxRateInput.value.trim();

    const taxRate = Number(taxRaw);

    const validTax =
        taxRaw !== "" &&
        Number.isFinite(taxRate) &&
        taxRate >= 0 &&
        taxRate <= 100;

    const tax = validTax
        ? roundMoney(subtotal * taxRate / 100)
        : 0;

    const total = roundMoney(subtotal + tax);

    setText("subtotal", money(subtotal));

    setText("taxAmount", money(tax));

    setText("grandTotal", money(total));

    return {
        items,
        subtotal,
        taxRate,
        validTax,
        tax,
        total
    };

}

taxRateInput.addEventListener(
    "input",
    calculateTotals
);


// 11. VALIDATE USER REVIEWED DETAILS

function validateInvoice(data) {

    if (
        !getValue("invoiceNumber") ||
        !getValue("invoiceDate") ||
        !getValue("sellerName") ||
        !getValue("buyerName")
    ) {

        return "Fill invoice number, date, " +
            "seller name and buyer name.";
    }

    if (
        !data.validTax
    ) {

        return "Tax rate must be 0 to 100%.";
    }

    if (
        data.items.length === 0 ||
        data.items.some(item => !item.valid)
    ) {

        return "Enter valid item descriptions, " +
            "quantities and rates.";
    }

    if (
        !Number.isFinite(data.total) ||
        data.total > 1000000000000
    ) {

        return "Invoice amount is invalid.";
    }

    for (const id of ["sellerGSTIN", "buyerGSTIN"]) {

        const gstin = getValue(id);

        if (gstin && gstin.length !== 15) {

            return "If entered, GSTIN must have " +
                "15 characters. Authenticity is " +
                "not verified.";
        }

    }

    return "";

}


// 12. BUILD DRAFT JSON OBJECT

function buildDraftInvoice(data) {

    return {

        documentType:
            "pdf-invoice-to-electronic-draft",

        schemaVersion:
            "toolhisabhub-draft-1.0",

        registrationStatus:
            "NOT_IRP_REGISTERED",

        disclaimer:
            "Not official GST INV-01 JSON. " +
            "No IRN or signed QR code.",

        source: {
            originalFile: selectedPDF
                ? selectedPDF.name
                : null,

            textExtractionUsed:
                extractedPDFText.trim() !== "",

            manuallyReviewed: true
        },

        invoice: {
            number: getValue("invoiceNumber"),
            date: getValue("invoiceDate"),
            currency: "INR"
        },

        seller: {
            name: getValue("sellerName"),
            gstin: getValue("sellerGSTIN")
                .toUpperCase(),
            address: getValue("sellerAddress")
        },

        buyer: {
            name: getValue("buyerName"),
            gstin: getValue("buyerGSTIN")
                .toUpperCase(),
            address: getValue("buyerAddress")
        },

        items: data.items.map(function(item) {

            return {
                lineNumber: item.lineNumber,
                description: item.description,
                quantity: item.quantity,
                unitRate: item.rate,
                amount: item.amount
            };

        }),

        totals: {
            subtotal: data.subtotal,
            genericTaxRatePercent: data.taxRate,
            genericTaxAmount: data.tax,
            grandTotal: data.total
        },

        notes: getValue("notes")

    };

}


// 13. GENERATE JSON

invoiceForm.addEventListener(
    "submit",
    function(event) {

        event.preventDefault();

        const data = calculateTotals();

        const error = validateInvoice(data);

        if (error) {

            errorMessage.textContent = error;

            return;
        }

        errorMessage.textContent = "";

        const invoice = buildDraftInvoice(data);

        generatedJSON = JSON.stringify(
            invoice,
            null,
            2
        );

        jsonOutput.value = generatedJSON;

        resultSection.classList.remove("d-none");

        resultStatus.textContent =
            "Draft JSON generated. " +
            "Not registered on GST IRP.";

    }
);


// 14. INVALIDATE JSON IF DETAILS CHANGE

invoiceForm.addEventListener(
    "input",
    function() {

        clearJSON();

    }
);


// 15. COPY JSON

copyBtn.addEventListener(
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
                "JSON copied.";

        } catch (error) {

            jsonOutput.focus();

            jsonOutput.select();

            resultStatus.textContent =
                "Press Ctrl+C to copy selected JSON.";

        }

    }
);


// 16. DOWNLOAD JSON

downloadBtn.addEventListener(
    "click",
    function() {

        if (!generatedJSON) {
            return;
        }

        const blob = new Blob(
            [generatedJSON],
            {
                type: "application/json;charset=utf-8"
            }
        );

        const url = URL.createObjectURL(blob);

        const safeName = getValue("invoiceNumber")
            .replace(/[^a-zA-Z0-9_-]/g, "-")
            .slice(0, 60) || "invoice";

        const link = document.createElement("a");

        link.href = url;

        link.download =
            "draft-pdf-invoice-" +
            safeName + ".json";

        document.body.appendChild(link);

        link.click();

        link.remove();

        setTimeout(function() {

            URL.revokeObjectURL(url);

        }, 60000);

        resultStatus.textContent =
            "JSON download requested.";

    }
);


// 17. INITIAL SAMPLE ITEM

addItem("Website Development", 1, 10000);

calculateTotals();
