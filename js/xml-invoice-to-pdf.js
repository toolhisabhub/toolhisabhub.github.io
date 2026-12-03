
/* ==========================================
   TOOLHISABHUB - XML INVOICE TO PDF
========================================== */


// 1. SELECT HTML ELEMENTS

const xmlInput =
    document.getElementById("xmlInput");

const convertBtn =
    document.getElementById("convertBtn");

const downloadBtn =
    document.getElementById("downloadBtn");

const previewSection =
    document.getElementById("previewSection");

const invoiceItems =
    document.getElementById("invoiceItems");

const statusMessage =
    document.getElementById("statusMessage");

const errorMessage =
    document.getElementById("errorMessage");


// 2. APPLICATION STATE

let invoiceData = null;

const MAX_FILE_BYTES = 1024 * 1024;

const MAX_ITEMS = 50;


// 3. HELPER FUNCTIONS

function showText(id, value) {

    document.getElementById(id).textContent = value;

}

function roundMoney(value) {

    return Math.round(
        (value + Number.EPSILON) * 100
    ) / 100;

}

function money(value) {

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(value);

}

function clearResult() {

    invoiceData = null;

    previewSection.classList.add("d-none");

    invoiceItems.replaceChildren();

    errorMessage.textContent = "";

    statusMessage.textContent = "";

}


// 4. READ DIRECT XML CHILD

function childElement(parent, name, required = true) {

    const matches = Array.from(parent.children)
        .filter(element => element.tagName === name);

    if (matches.length > 1) {

        throw new Error(
            "Duplicate XML field: " + name
        );

    }

    if (matches.length === 0) {

        if (required) {

            throw new Error(
                "Missing XML field: " + name
            );

        }

        return null;

    }

    return matches[0];

}

function childText(parent, name, required = true) {

    const element = childElement(
        parent,
        name,
        required
    );

    if (!element) {
        return "";
    }

    // Do not accept nested markup in a text field.
    if (element.children.length > 0) {

        throw new Error(
            "Unexpected nested data in: " + name
        );

    }

    const value = element.textContent.trim();

    if (required && !value) {

        throw new Error(
            "Empty XML field: " + name
        );

    }

    return value;

}


// 5. STRICT NUMBER VALIDATION

function parseAmount(text, field, allowZero = true) {

    // Reject NaN, exponents and unusual values.
    if (!/^\d+(?:\.\d{1,2})?$/.test(text)) {

        throw new Error(
            "Invalid number in " + field
        );

    }

    const value = Number(text);

    if (
        !Number.isFinite(value) ||
        value > 1000000000 ||
        (!allowZero && value <= 0)
    ) {

        throw new Error(
            "Invalid value in " + field
        );

    }

    return value;

}


// 6. PARSE SUPPORTED XML SCHEMA

function parseInvoiceXML(xmlText) {

    // Reject DTD and entities rather than
    // processing arbitrary XML declarations.
    if (/<!DOCTYPE|<!ENTITY/i.test(xmlText)) {

        throw new Error(
            "DTD and entity declarations are not supported."
        );

    }

    const parser = new DOMParser();

    const documentXML = parser.parseFromString(
        xmlText,
        "application/xml"
    );

    if (
        documentXML.getElementsByTagName(
            "parsererror"
        ).length > 0
    ) {

        throw new Error(
            "Invalid XML syntax."
        );

    }

    if (documentXML.doctype) {

        throw new Error(
            "XML DOCTYPE is not supported."
        );

    }

    const root = documentXML.documentElement;

    if (
        root.tagName !== "ToolHisabHubInvoice" ||
        root.namespaceURI
    ) {

        throw new Error(
            "Unsupported XML format. Use " +
            "ToolHisabHubInvoice."
        );

    }


    // Invoice information
    const invoiceNumber =
        childText(root, "InvoiceNumber");

    const invoiceDate =
        childText(root, "InvoiceDate");

    if (
        !/^\d{4}-\d{2}-\d{2}$/.test(invoiceDate)
    ) {

        throw new Error(
            "Use YYYY-MM-DD for InvoiceDate."
        );

    }

    const parsedDate =
        new Date(invoiceDate + "T00:00:00Z");

    if (
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10)
            !== invoiceDate
    ) {

        throw new Error(
            "InvoiceDate is not a valid date."
        );

    }


    // Seller and buyer
    const sellerNode =
        childElement(root, "Seller");

    const buyerNode =
        childElement(root, "Buyer");

    const seller = {
        name: childText(sellerNode, "Name"),
        address: childText(
            sellerNode,
            "Address",
            false
        )
    };

    const buyer = {
        name: childText(buyerNode, "Name"),
        address: childText(
            buyerNode,
            "Address",
            false
        )
    };


    // Items
    const itemsNode =
        childElement(root, "Items");

    const itemNodes = Array.from(
        itemsNode.children
    );

    if (
        itemNodes.length === 0 ||
        itemNodes.length > MAX_ITEMS ||
        itemNodes.some(
            node => node.tagName !== "Item"
        )
    ) {

        throw new Error(
            "XML must contain 1 to 50 Item entries."
        );

    }

    const items = itemNodes.map(function(node) {

        const description =
            childText(node, "Description");

        const quantity = parseAmount(
            childText(node, "Quantity"),
            "Quantity",
            false
        );

        const unitPrice = parseAmount(
            childText(node, "UnitPrice"),
            "UnitPrice"
        );

        return {
            description,
            quantity,
            unitPrice,
            amount: roundMoney(
                quantity * unitPrice
            )
        };

    });


    // Generic tax
    const taxRate = parseAmount(
        childText(root, "TaxRate"),
        "TaxRate"
    );

    if (taxRate > 100) {

        throw new Error(
            "Tax rate cannot exceed 100%."
        );

    }

    let subtotal = roundMoney(
        items.reduce(
            (sum, item) => sum + item.amount,
            0
        )
    );

    const taxAmount = roundMoney(
        subtotal * taxRate / 100
    );

    const grandTotal = roundMoney(
        subtotal + taxAmount
    );

    if (
        !Number.isFinite(grandTotal) ||
        grandTotal > 1000000000000
    ) {

        throw new Error(
            "Invoice total is too large."
        );

    }

    return {
        invoiceNumber,
        invoiceDate,
        seller,
        buyer,
        items,
        subtotal,
        taxRate,
        taxAmount,
        grandTotal,
        notes: childText(root, "Notes", false)
    };

}


// 7. DISPLAY INVOICE PREVIEW

function renderInvoice(data) {

    showText("sellerName", data.seller.name);

    showText(
        "sellerAddress",
        data.seller.address
    );

    showText(
        "buyerName",
        data.buyer.name
    );

    showText(
        "buyerAddress",
        data.buyer.address
    );

    showText(
        "invoiceNumber",
        "Invoice #: " + data.invoiceNumber
    );

    showText(
        "invoiceDate",
        "Date: " + data.invoiceDate
    );


    // Clear old rows
    invoiceItems.replaceChildren();


    // Create item rows safely
    data.items.forEach(function(item) {

        const row = document.createElement("tr");

        const values = [
            item.description,
            item.quantity,
            money(item.unitPrice),
            money(item.amount)
        ];

        values.forEach(function(value) {

            const cell =
                document.createElement("td");

            // Important: use textContent,
            // not untrusted XML as innerHTML.
            cell.textContent = value;

            row.appendChild(cell);

        });

        invoiceItems.appendChild(row);

    });


    // Totals
    showText(
        "subtotal",
        money(data.subtotal)
    );

    showText(
        "taxLabel",
        "Tax (" + data.taxRate + "%)"
    );

    showText(
        "taxAmount",
        money(data.taxAmount)
    );

    showText(
        "grandTotal",
        money(data.grandTotal)
    );

    showText(
        "invoiceNotes",
        data.notes || "Thank you for your business."
    );

    previewSection.classList.remove("d-none");

}


// 8. HANDLE XML FILE UPLOAD

xmlInput.addEventListener(
    "change",
    function() {

        clearResult();

        const file = xmlInput.files[0];

        convertBtn.disabled =
            !file ||
            file.size === 0 ||
            file.size > MAX_FILE_BYTES ||
            !file.name.toLowerCase().endsWith(".xml");

        if (file && convertBtn.disabled) {

            errorMessage.textContent =
                "Choose a valid XML file up to 1 MB.";

        }

    }
);


// 9. READ AND CONVERT XML

convertBtn.addEventListener(
    "click",
    async function() {

        clearResult();

        const file = xmlInput.files[0];

        if (!file) {
            return;
        }

        convertBtn.disabled = true;

        statusMessage.textContent =
            "Reading XML invoice...";

        try {

            const xmlText = await file.text();

            const parsedData =
                parseInvoiceXML(xmlText);

            invoiceData = parsedData;

            renderInvoice(invoiceData);

            statusMessage.textContent =
                "Invoice loaded. Review the preview " +
                "before downloading.";

        } catch (error) {

            errorMessage.textContent =
                error.message ||
                "Could not process XML file.";

        } finally {

            convertBtn.disabled = false;

        }

    }
);


// 10. GENERATE PDF

function createInvoicePDF(data) {

    if (
        !window.jspdf ||
        !window.jspdf.jsPDF
    ) {

        throw new Error(
            "jsPDF library is not loaded."
        );

    }

    // Standard PDF fonts do not support all
    // Unicode scripts. This version only supports
    // printable ASCII in the downloaded PDF.
    const allText = [
        data.invoiceNumber,
        data.seller.name,
        data.seller.address,
        data.buyer.name,
        data.buyer.address,
        data.notes,
        ...data.items.map(item => item.description)
    ];

    if (
        allText.some(
            value => /[^\x20-\x7E\n\r]/.test(value)
        )
    ) {

        throw new Error(
            "This PDF export supports basic " +
            "English text only. Hindi and other " +
            "Unicode text require a custom font."
        );

    }

    const { jsPDF } = window.jspdf;

    const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4"
    });

    const left = 17;
    const right = 193;
    const pageBottom = 275;

    let y = 20;


    // Keep content inside A4 pages
    function ensureSpace(height = 10) {

        if (y + height > pageBottom) {

            doc.addPage();

            y = 20;

        }

    }


    // Write wrapped text with page breaks
    function writeWrapped(
        text,
        x = left,
        width = 175,
        lineHeight = 6
    ) {

        const lines = doc.splitTextToSize(
            String(text),
            width
        );

        for (const line of lines) {

            ensureSpace(lineHeight);

            doc.text(line, x, y);

            y += lineHeight;

        }

    }


    // Header
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);

    doc.setTextColor(18, 60, 106);

    doc.text("INVOICE", left, y);

    y += 12;


    // Invoice information
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);

    doc.text(
        "Invoice #: " + data.invoiceNumber,
        left,
        y
    );

    y += 7;

    doc.text(
        "Date: " + data.invoiceDate,
        left,
        y
    );

    y += 10;


    // Seller
    doc.setFont("helvetica", "bold");

    doc.text("FROM", left, y);

    y += 7;

    doc.setFont("helvetica", "normal");

    writeWrapped(
        data.seller.name + "\n" +
        data.seller.address
    );

    y += 5;


    // Buyer
    ensureSpace(20);

    doc.setFont("helvetica", "bold");

    doc.text("BILL TO", left, y);

    y += 7;

    doc.setFont("helvetica", "normal");

    writeWrapped(
        data.buyer.name + "\n" +
        data.buyer.address
    );

    y += 8;


    // Items heading
    ensureSpace(18);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);

    doc.text("ITEMS", left, y);

    y += 8;


    // Items
    doc.setFontSize(10);

    data.items.forEach(function(item, index) {

        ensureSpace(20);

        doc.setFont("helvetica", "bold");

        writeWrapped(
            (index + 1) + ". " + item.description
        );

        doc.setFont("helvetica", "normal");

        writeWrapped(
            "Qty: " + item.quantity +
            "   Rate: INR " +
            item.unitPrice.toFixed(2) +
            "   Amount: INR " +
            item.amount.toFixed(2)
        );

        y += 4;

    });


    // Totals
    ensureSpace(35);

    doc.setDrawColor(180, 195, 210);

    doc.line(left, y, right, y);

    y += 9;

    doc.text(
        "Subtotal: INR " +
        data.subtotal.toFixed(2),
        left,
        y
    );

    y += 8;

    doc.text(
        "Tax (" + data.taxRate +
        "%): INR " +
        data.taxAmount.toFixed(2),
        left,
        y
    );

    y += 9;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);

    doc.text(
        "Grand Total: INR " +
        data.grandTotal.toFixed(2),
        left,
        y
    );

    y += 15;


    // Notes
    if (data.notes) {

        ensureSpace(15);

        doc.setFontSize(10);

        doc.text("NOTES", left, y);

        y += 7;

        doc.setFont("helvetica", "normal");

        writeWrapped(data.notes);

    }

    return doc;

}


// 11. DOWNLOAD PDF

downloadBtn.addEventListener(
    "click",
    function() {

        if (!invoiceData) {
            return;
        }

        try {

            const doc = createInvoicePDF(
                invoiceData
            );

            const safeName = invoiceData.invoiceNumber
                .replace(/[^a-zA-Z0-9_-]/g, "-")
                .slice(0, 60) || "invoice";

            doc.save(
                "ToolHisabHub-Invoice-" +
                safeName + ".pdf"
            );

            errorMessage.textContent = "";

            statusMessage.textContent =
                "PDF download requested.";

        } catch (error) {

            errorMessage.textContent =
                error.message ||
                "PDF generation failed.";

        }

    }
);
