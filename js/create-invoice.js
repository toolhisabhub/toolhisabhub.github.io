
/* ==========================================
   TOOLHISABHUB - CREATE INVOICE TOOL
========================================== */

// 1. SELECT HTML ELEMENTS

const invoiceForm =
    document.getElementById("invoiceForm");

const itemsBody =
    document.getElementById("itemsBody");

const addItemBtn =
    document.getElementById("addItemBtn");

const discountRate =
    document.getElementById("discountRate");

const taxRate =
    document.getElementById("taxRate");

const invoiceError =
    document.getElementById("invoiceError");

const invoicePreview =
    document.getElementById("invoicePreview");

const printActions =
    document.getElementById("printActions");

const printInvoiceBtn =
    document.getElementById("printInvoiceBtn");

const printItemsBody =
    document.getElementById("printItemsBody");


// 2. APPLICATION SETTINGS

const MAX_ITEMS = 30;

let invoiceIsReady = false;


// 3. FORMAT INDIAN CURRENCY

function formatMoney(amount) {

    return amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

}


// 4. READ HTML INPUT VALUE

function getValue(id) {

    return document.getElementById(id).value.trim();

}


// 5. SAFE TEXT OUTPUT

function putText(id, value) {

    document.getElementById(id).textContent = value;

}


// 6. HIDE OLD INVOICE PREVIEW

function hidePreview() {

    invoiceIsReady = false;

    invoicePreview.classList.add("d-none");

    printActions.classList.add("d-none");

    invoiceError.textContent = "";

}


// 7. ADD NEW ITEM ROW

function addItem(name = "", quantity = 1, rate = 0) {

    if (itemsBody.rows.length >= MAX_ITEMS) {

        invoiceError.textContent =
            "Maximum 30 invoice items allowed.";

        return;

    }

    const row = document.createElement("tr");

    // Static template: never put user text in innerHTML
    row.innerHTML = `
        <td>
            <input type="text"
                   class="form-control item-name"
                   placeholder="Product or service"
                   maxlength="150"
                   required>
        </td>

        <td>
            <input type="number"
                   class="form-control item-quantity"
                   min="0.01"
                   step="any"
                   required>
        </td>

        <td>
            <input type="number"
                   class="form-control item-rate"
                   min="0"
                   step="any"
                   required>
        </td>

        <td>
            <span class="item-amount">₹0.00</span>
        </td>

        <td>
            <button type="button"
                    class="btn btn-outline-danger btn-sm
                           remove-item">
                Remove
            </button>
        </td>
    `;

    // Assign input values safely
    row.querySelector(".item-name").value = name;

    row.querySelector(".item-quantity").value =
        quantity;

    row.querySelector(".item-rate").value = rate;


    // Recalculate when item inputs change
    row.querySelectorAll("input").forEach(
        function(input) {

            input.addEventListener(
                "input",
                function() {

                    hidePreview();

                    calculateTotals();

                }
            );

        }
    );


    // Remove item row
    row.querySelector(".remove-item")
        .addEventListener(
            "click",
            function() {

                if (itemsBody.rows.length <= 1) {

                    invoiceError.textContent =
                        "At least one item is required.";

                    return;

                }

                row.remove();

                hidePreview();

                calculateTotals();

            }
        );


    itemsBody.appendChild(row);

    hidePreview();

    calculateTotals();

}


// 8. ADD ITEM BUTTON

addItemBtn.addEventListener(
    "click",
    function() {

        addItem();

    }
);


// 9. GET ALL ITEM VALUES

function getItems() {

    const rows = Array.from(
        itemsBody.querySelectorAll("tr")
    );

    return rows.map(function(row) {

        const name = row.querySelector(
            ".item-name"
        ).value.trim();

        const quantity = Number(
            row.querySelector(".item-quantity").value
        );

        const rate = Number(
            row.querySelector(".item-rate").value
        );

        return {
            name: name,
            quantity: quantity,
            rate: rate,
            amount: quantity * rate
        };

    });

}


// 10. CALCULATE SUBTOTAL, DISCOUNT AND TAX

function calculateTotals() {

    const items = getItems();

    let subtotal = 0;

    items.forEach(function(item, index) {

        // Invalid data is treated as zero
        // for live preview only.
        const valid =
            Number.isFinite(item.quantity) &&
            item.quantity > 0 &&
            Number.isFinite(item.rate) &&
            item.rate >= 0;

        const amount = valid
            ? item.amount
            : 0;

        subtotal += amount;

        const row = itemsBody.rows[index];

        row.querySelector(".item-amount")
            .textContent = formatMoney(amount);

    });


    const discount = Number(discountRate.value);

    const tax = Number(taxRate.value);

    const validDiscount =
        Number.isFinite(discount) &&
        discount >= 0 &&
        discount <= 100;

    const validTax =
        Number.isFinite(tax) &&
        tax >= 0 &&
        tax <= 100;


    const discountAmount = validDiscount
        ? subtotal * discount / 100
        : 0;

    const taxableAmount =
        subtotal - discountAmount;

    const taxAmount = validTax
        ? taxableAmount * tax / 100
        : 0;

    const grandTotal =
        taxableAmount + taxAmount;


    putText(
        "liveSubtotal",
        formatMoney(subtotal)
    );

    putText(
        "liveDiscount",
        formatMoney(discountAmount)
    );

    putText(
        "liveTax",
        formatMoney(taxAmount)
    );

    putText(
        "liveGrandTotal",
        formatMoney(grandTotal)
    );


    return {
        items,
        subtotal,
        discountAmount,
        taxableAmount,
        taxAmount,
        grandTotal
    };

}


// 11. RECALCULATE WHEN DISCOUNT/TAX CHANGES

discountRate.addEventListener(
    "input",
    function() {

        hidePreview();

        calculateTotals();

    }
);

taxRate.addEventListener(
    "input",
    function() {

        hidePreview();

        calculateTotals();

    }
);


// 12. HIDE OLD PREVIEW WHEN DETAILS CHANGE

invoiceForm.addEventListener(
    "input",
    function(event) {

        hidePreview();

    }
);


// 13. VALIDATE INVOICE DATA

function validateInvoice(data) {

    if (
        getValue("sellerName") === "" ||
        getValue("buyerName") === "" ||
        getValue("invoiceNumber") === "" ||
        getValue("invoiceDate") === ""
    ) {

        return "Fill in all required invoice details.";

    }

    const due = getValue("dueDate");

    const issued = getValue("invoiceDate");

    if (due && due < issued) {

        return "Due date cannot be before invoice date.";

    }

    if (
        discountRate.value.trim() === "" ||
        taxRate.value.trim() === "" ||
        !Number.isFinite(Number(discountRate.value)) ||
        !Number.isFinite(Number(taxRate.value)) ||
        Number(discountRate.value) < 0 ||
        Number(discountRate.value) > 100 ||
        Number(taxRate.value) < 0 ||
        Number(taxRate.value) > 100
    ) {

        return "Discount and tax must be between 0 and 100%.";

    }

    if (data.items.length === 0) {

        return "Add at least one invoice item.";

    }

    const invalidItem = data.items.some(
        function(item) {

            return (
                !item.name ||
                !Number.isFinite(item.quantity) ||
                !Number.isFinite(item.rate) ||
                item.quantity <= 0 ||
                item.rate < 0 ||
                !Number.isFinite(item.amount)
            );

        }
    );

    if (invalidItem) {

        return "Enter valid item names, quantities and rates.";

    }

    if (
        !Number.isFinite(data.subtotal) ||
        !Number.isFinite(data.grandTotal)
    ) {

        return "Invoice total is invalid.";

    }

    return "";

}


// 14. DATE FORMATTING

function formatDate(dateText) {

    if (!dateText) {
        return "Not specified";
    }

    // Treat YYYY-MM-DD as a calendar date,
    // not an automatically shifted time zone.
    const parts = dateText.split("-");

    if (parts.length !== 3) {
        return dateText;
    }

    return (
        parts[2] + "/" +
        parts[1] + "/" +
        parts[0]
    );

}


// 15. GENERATE PRINTABLE INVOICE

function generateInvoice(event) {

    event.preventDefault();

    hidePreview();

    const data = calculateTotals();

    const error = validateInvoice(data);

    if (error) {

        invoiceError.textContent = error;

        return;

    }


    // Business details
    putText(
        "printSellerName",
        getValue("sellerName")
    );

    putText(
        "printSellerPhone",
        getValue("sellerPhone")
    );

    putText(
        "printSellerAddress",
        getValue("sellerAddress")
    );


    // Customer details
    putText(
        "printBuyerName",
        getValue("buyerName")
    );

    putText(
        "printBuyerPhone",
        getValue("buyerPhone")
    );

    putText(
        "printBuyerAddress",
        getValue("buyerAddress")
    );


    // Invoice details
    putText(
        "printInvoiceNumber",
        "Invoice #: " + getValue("invoiceNumber")
    );

    putText(
        "printInvoiceDate",
        "Invoice Date: " +
        formatDate(getValue("invoiceDate"))
    );

    putText(
        "printDueDate",
        "Due Date: " +
        formatDate(getValue("dueDate"))
    );


    // Clear previous item rows
    printItemsBody.replaceChildren();


    // Add each item to printed invoice
    data.items.forEach(function(item) {

        const row =
            document.createElement("tr");

        const values = [
            item.name,
            item.quantity,
            formatMoney(item.rate),
            formatMoney(item.amount)
        ];

        values.forEach(function(value) {

            const cell =
                document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);

        });

        printItemsBody.appendChild(row);

    });


    // Display totals
    putText(
        "printSubtotal",
        formatMoney(data.subtotal)
    );

    putText(
        "printDiscount",
        "− " + formatMoney(data.discountAmount)
    );

    putText(
        "printTax",
        "+ " + formatMoney(data.taxAmount)
    );

    putText(
        "printGrandTotal",
        formatMoney(data.grandTotal)
    );


    // Additional notes
    putText(
        "printNotes",
        getValue("invoiceNotes") ||
        "Thank you for your business."
    );


    // Show preview
    invoicePreview.classList.remove("d-none");

    printActions.classList.remove("d-none");

    invoiceIsReady = true;


    // Scroll to invoice preview
    invoicePreview.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}


// 16. SUBMIT FORM EVENT

invoiceForm.addEventListener(
    "submit",
    generateInvoice
);


// 17. PRINT OR SAVE AS PDF

printInvoiceBtn.addEventListener(
    "click",
    function() {

        if (!invoiceIsReady) {
            return;
        }

        window.print();

    }
);


// 18. INITIAL INVOICE DATE

function setDefaultDate() {

    const today = new Date();

    const year = today.getFullYear();

    const month = String(
        today.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        today.getDate()
    ).padStart(2, "0");

    document.getElementById(
        "invoiceDate"
    ).value = year + "-" + month + "-" + day;

}


// 19. LOAD SAMPLE ITEM

setDefaultDate();

addItem("Website Design", 2, 1500);

// Example invoice number (user must verify uniqueness)
document.getElementById(
    "invoiceNumber"
).value = "INV-001";

calculateTotals();
