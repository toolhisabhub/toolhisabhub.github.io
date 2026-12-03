
/* ==========================================
   TOOLHISABHUB - VISUAL INVOICE CREATOR
========================================== */


// 1. SELECT HTML ELEMENTS

const itemEditor =
    document.getElementById("itemEditor");

const addItemBtn =
    document.getElementById("addItemBtn");

const previewItems =
    document.getElementById("previewItems");

const logoInput =
    document.getElementById("logoInput");

const removeLogoBtn =
    document.getElementById("removeLogoBtn");

const previewLogo =
    document.getElementById("previewLogo");

const invoicePaper =
    document.getElementById("invoicePaper");

const themeSelect =
    document.getElementById("themeSelect");

const discountRate =
    document.getElementById("discountRate");

const taxRate =
    document.getElementById("taxRate");

const printBtn =
    document.getElementById("printBtn");

const editorError =
    document.getElementById("editorError");


// 2. APP SETTINGS

const MAX_ITEMS = 30;

const MAX_LOGO_BYTES = 2 * 1024 * 1024;

let logoURL = null;


// 3. FORMAT INDIAN CURRENCY

function formatMoney(amount) {

    return amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

}


// 4. READ AN INPUT

function getValue(id) {

    return document.getElementById(id).value.trim();

}


// 5. WRITE SAFE TEXT INTO PREVIEW

function putText(id, value) {

    document.getElementById(id).textContent = value;

}


// 6. FORMAT DATE

function formatDate(dateString) {

    if (!dateString) {
        return "Not specified";
    }

    const parts = dateString.split("-");

    if (parts.length !== 3) {
        return dateString;
    }

    return (
        parts[2] + "/" +
        parts[1] + "/" +
        parts[0]
    );

}


// 7. CREATE AN INVOICE ITEM EDITOR

function addItem(
    name = "",
    quantity = 1,
    rate = 0
) {

    if (
        itemEditor.children.length >= MAX_ITEMS
    ) {

        editorError.textContent =
            "Maximum 30 items allowed.";

        return;

    }

    const card = document.createElement("div");

    card.className = "editor-item";


    // Static HTML only - user data is assigned
    // through input.value instead of innerHTML.
    card.innerHTML = `
        <h4>Invoice Item</h4>

        <div class="mb-2">
            <label class="form-label">
                Product / Service
            </label>

            <input
                type="text"
                class="form-control item-name"
                maxlength="150"
                placeholder="Item description">
        </div>

        <div class="row">

            <div class="col-6">
                <label class="form-label">
                    Quantity
                </label>

                <input
                    type="number"
                    class="form-control item-qty"
                    min="0.01"
                    step="any">
            </div>

            <div class="col-6">
                <label class="form-label">
                    Rate (₹)
                </label>

                <input
                    type="number"
                    class="form-control item-rate"
                    min="0"
                    step="any">
            </div>

        </div>

        <button
            type="button"
            class="btn btn-outline-danger
                   btn-sm remove-item">
            Remove Item
        </button>
    `;


    // Insert values
    card.querySelector(".item-name").value =
        name;

    card.querySelector(".item-qty").value =
        quantity;

    card.querySelector(".item-rate").value =
        rate;


    // Refresh preview whenever item changes
    card.querySelectorAll("input").forEach(
        function(input) {

            input.addEventListener(
                "input",
                updateInvoicePreview
            );

        }
    );


    // Remove button
    card.querySelector(".remove-item")
        .addEventListener(
            "click",
            function() {

                if (itemEditor.children.length <= 1) {

                    editorError.textContent =
                        "At least one item is required.";

                    return;

                }

                card.remove();

                updateInvoicePreview();

            }
        );


    itemEditor.appendChild(card);

    updateInvoicePreview();

}


// 8. ADD ITEM BUTTON

addItemBtn.addEventListener(
    "click",
    function() {

        addItem();

    }
);


// 9. READ INVOICE ITEMS

function getItems() {

    const cards = Array.from(
        itemEditor.querySelectorAll(".editor-item")
    );

    return cards.map(function(card) {

        const name = card.querySelector(
            ".item-name"
        ).value.trim();

        const qtyRaw = card.querySelector(
            ".item-qty"
        ).value.trim();

        const rateRaw = card.querySelector(
            ".item-rate"
        ).value.trim();

        const quantity = Number(qtyRaw);

        const rate = Number(rateRaw);

        const valid =
            name !== "" &&
            qtyRaw !== "" &&
            rateRaw !== "" &&
            Number.isFinite(quantity) &&
            Number.isFinite(rate) &&
            quantity > 0 &&
            rate >= 0;

        return {
            name,
            quantity,
            rate,
            amount: valid
                ? quantity * rate
                : 0,
            valid
        };

    });

}


// 10. VALIDATE THE INVOICE

function validateInvoice(items) {

    if (
        !getValue("businessName") ||
        !getValue("customerName") ||
        !getValue("invoiceNumber") ||
        !getValue("invoiceDate")
    ) {

        return "Enter business, customer, " +
               "invoice number and date.";

    }

    const dueDate = getValue("dueDate");

    if (
        dueDate &&
        dueDate < getValue("invoiceDate")
    ) {

        return "Due date cannot be before invoice date.";

    }

    if (
        items.length === 0 ||
        items.some(item => !item.valid)
    ) {

        return "Enter valid item descriptions, " +
               "quantities and rates.";

    }

    const discount = Number(discountRate.value);

    const tax = Number(taxRate.value);

    if (
        discountRate.value.trim() === "" ||
        taxRate.value.trim() === "" ||
        !Number.isFinite(discount) ||
        !Number.isFinite(tax) ||
        discount < 0 ||
        discount > 100 ||
        tax < 0 ||
        tax > 100
    ) {

        return "Discount and tax must be 0-100%.";

    }

    return "";

}


// 11. UPDATE LIVE PREVIEW

function updateInvoicePreview() {

    editorError.textContent = "";


    // Business details
    putText(
        "previewBusinessName",
        getValue("businessName") ||
        "Business Name"
    );

    putText(
        "previewBusinessAddress",
        getValue("businessAddress")
    );

    putText(
        "previewBusinessContact",
        getValue("businessContact")
    );


    // Customer
    putText(
        "previewCustomerName",
        getValue("customerName") ||
        "Customer Name"
    );

    putText(
        "previewCustomerAddress",
        getValue("customerAddress")
    );


    // Invoice number and dates
    putText(
        "previewInvoiceNumber",
        "Invoice #: " +
        getValue("invoiceNumber")
    );

    putText(
        "previewInvoiceDate",
        "Date: " +
        formatDate(getValue("invoiceDate"))
    );

    putText(
        "previewDueDate",
        "Due: " +
        formatDate(getValue("dueDate"))
    );


    // Change invoice theme
    invoicePaper.classList.remove(
        "theme-blue",
        "theme-green",
        "theme-slate"
    );

    invoicePaper.classList.add(
        "theme-" + themeSelect.value
    );


    // Get current invoice items
    const items = getItems();

    // Clear old preview item rows
    previewItems.replaceChildren();

    let subtotal = 0;


    // Build the invoice table
    items.forEach(function(item) {

        subtotal += item.amount;

        const row =
            document.createElement("tr");

        const values = [
            item.name || "Item",
            Number.isFinite(item.quantity)
                ? item.quantity
                : 0,
            formatMoney(
                Number.isFinite(item.rate)
                    ? Math.max(0, item.rate)
                    : 0
            ),
            formatMoney(item.amount)
        ];

        values.forEach(function(value) {

            const cell =
                document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);

        });

        previewItems.appendChild(row);

    });


    // Discount percentage
    const discount =
        Number(discountRate.value);

    const tax =
        Number(taxRate.value);

    const safeDiscount =
        Number.isFinite(discount) &&
        discount >= 0 &&
        discount <= 100
            ? discount
            : 0;

    const safeTax =
        Number.isFinite(tax) &&
        tax >= 0 &&
        tax <= 100
            ? tax
            : 0;


    // Invoice-level discount
    const discountAmount =
        subtotal * safeDiscount / 100;

    // Tax after discount
    const taxableAmount =
        subtotal - discountAmount;

    const taxAmount =
        taxableAmount * safeTax / 100;

    const grandTotal =
        taxableAmount + taxAmount;


    // Update totals
    putText(
        "previewSubtotal",
        formatMoney(subtotal)
    );

    putText(
        "previewDiscount",
        "− " + formatMoney(discountAmount)
    );

    putText(
        "previewTax",
        "+ " + formatMoney(taxAmount)
    );

    putText(
        "previewGrandTotal",
        formatMoney(grandTotal)
    );


    // Notes
    putText(
        "previewNotes",
        getValue("invoiceNotes") ||
        "Thank you for your business."
    );

}


// 12. REFRESH PREVIEW ON ALL EDITOR INPUTS

document.querySelectorAll(
    ".editor-panel input, " +
    ".editor-panel textarea, " +
    ".editor-panel select"
).forEach(function(input) {

    if (input.id !== "logoInput") {

        input.addEventListener(
            "input",
            updateInvoicePreview
        );

    }

});


// 13. VALIDATE AND UPLOAD BUSINESS LOGO

logoInput.addEventListener(
    "change",
    function() {

        const file = logoInput.files[0];

        if (!file) {
            return;
        }

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (
            !allowedTypes.includes(file.type)
        ) {

            editorError.textContent =
                "Choose a JPG, PNG or WebP logo.";

            logoInput.value = "";

            return;

        }

        if (
            file.size === 0 ||
            file.size > MAX_LOGO_BYTES
        ) {

            editorError.textContent =
                "Logo must be under 2 MB.";

            logoInput.value = "";

            return;

        }


        // Revoke old logo URL
        if (logoURL) {

            URL.revokeObjectURL(logoURL);

        }

        logoURL =
            URL.createObjectURL(file);

        previewLogo.src = logoURL;

        previewLogo.classList.remove("d-none");

        editorError.textContent = "";

    }
);


// 14. REMOVE LOGO BUTTON

removeLogoBtn.addEventListener(
    "click",
    function() {

        if (logoURL) {

            URL.revokeObjectURL(logoURL);

            logoURL = null;

        }

        logoInput.value = "";

        previewLogo.removeAttribute("src");

        previewLogo.classList.add("d-none");

    }
);


// 15. PRINT / SAVE AS PDF

printBtn.addEventListener(
    "click",
    function() {

        const items = getItems();

        const error = validateInvoice(items);

        if (error) {

            editorError.textContent = error;

            return;

        }

        // Check computed totals
        const subtotal = items.reduce(
            (sum, item) => sum + item.amount,
            0
        );

        const discount =
            Number(discountRate.value);

        const tax =
            Number(taxRate.value);

        const grandTotal =
            subtotal *
            (1 - discount / 100) *
            (1 + tax / 100);

        if (
            !Number.isFinite(grandTotal)
        ) {

            editorError.textContent =
                "Invoice total is invalid.";

            return;

        }

        editorError.textContent = "";

        updateInvoicePreview();

        window.print();

    }
);


// 16. SET TODAY'S DATE

function setTodayDate() {

    const now = new Date();

    const year = now.getFullYear();

    const month = String(
        now.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        now.getDate()
    ).padStart(2, "0");

    document.getElementById(
        "invoiceDate"
    ).value =
        year + "-" + month + "-" + day;

}


// 17. RELEASE LOGO URL WHEN PAGE CLOSES

window.addEventListener(
    "pagehide",
    function() {

        if (logoURL) {

            URL.revokeObjectURL(logoURL);

        }

    }
);


// 18. INITIALIZE TOOL

setTodayDate();

addItem("Website Design", 2, 1500);

updateInvoicePreview();
