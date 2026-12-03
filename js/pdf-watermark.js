
/* ==========================================
   TOOLHISABHUB - PDF WATERMARK
========================================== */

// 1. SELECT HTML ELEMENTS

const pdfInput =
    document.getElementById("pdfInput");

const fileInfo =
    document.getElementById("fileInfo");

const fileName =
    document.getElementById("fileName");

const pageCount =
    document.getElementById("pageCount");

const fileSize =
    document.getElementById("fileSize");

const watermarkText =
    document.getElementById("watermarkText");

const fontSize =
    document.getElementById("fontSize");

const fontSizeValue =
    document.getElementById("fontSizeValue");

const opacity =
    document.getElementById("opacity");

const opacityValue =
    document.getElementById("opacityValue");

const rotation =
    document.getElementById("rotation");

const watermarkColor =
    document.getElementById("watermarkColor");

const watermarkBtn =
    document.getElementById("watermarkBtn");

const processingStatus =
    document.getElementById("processingStatus");

const resultBox =
    document.getElementById("resultBox");

const resultPages =
    document.getElementById("resultPages");

const resultSize =
    document.getElementById("resultSize");

const resultWatermark =
    document.getElementById("resultWatermark");

const pdfPreview =
    document.getElementById("pdfPreview");

const downloadBtn =
    document.getElementById("downloadBtn");

const watermarkError =
    document.getElementById("watermarkError");


// 2. VARIABLES

let selectedFile = null;

let pdfBytes = null;

let watermarkedURL = null;

let totalPDFPages = 0;

let isProcessing = false;

const MAX_PDF_BYTES = 20 * 1024 * 1024;

const MAX_PAGES = 100;


// 3. FORMAT SIZE

function formatSize(bytes) {

    if (bytes < 1024 * 1024) {

        return (bytes / 1024).toFixed(2) + " KB";

    }

    return (bytes / (1024 * 1024))
        .toFixed(2) + " MB";

}


// 4. REMOVE PREVIOUS RESULT

function clearResult() {

    resultBox.classList.add("d-none");

    pdfPreview.removeAttribute("src");

    downloadBtn.removeAttribute("href");

    processingStatus.textContent = "";

    watermarkError.textContent = "";

    if (watermarkedURL) {

        URL.revokeObjectURL(watermarkedURL);

        watermarkedURL = null;

    }

}


// 5. UPDATE SLIDER VALUES

fontSize.addEventListener(
    "input",
    function() {

        fontSizeValue.textContent =
            fontSize.value + " pt";

        clearResult();

    }
);

opacity.addEventListener(
    "input",
    function() {

        opacityValue.textContent =
            opacity.value + "%";

        clearResult();

    }
);


// 6. CLEAR RESULT WHEN SETTINGS CHANGE

[
    watermarkText,
    rotation,
    watermarkColor
].forEach(function(input) {

    input.addEventListener(
        "input",
        clearResult
    );

});


// 7. DISABLE CONTROLS DURING PROCESSING

const settingInputs = [
    pdfInput,
    watermarkText,
    fontSize,
    opacity,
    rotation,
    watermarkColor
];

function setProcessingState(processing) {

    isProcessing = processing;

    settingInputs.forEach(function(input) {

        input.disabled = processing;

    });

    watermarkBtn.disabled =
        processing || !pdfBytes;

    watermarkBtn.textContent = processing
        ? "Adding Watermark..."
        : "Add Watermark to PDF";

}


// 8. HANDLE PDF UPLOAD

pdfInput.addEventListener(
    "change",
    async function() {

        if (isProcessing) {
            return;
        }

        clearResult();

        selectedFile = null;

        pdfBytes = null;

        totalPDFPages = 0;

        watermarkBtn.disabled = true;

        fileInfo.classList.add("d-none");

        const file = pdfInput.files[0];

        if (!file) {
            return;
        }

        const validPDF =
            file.type === "application/pdf" ||
            file.name.toLowerCase().endsWith(".pdf");

        if (!validPDF) {

            watermarkError.textContent =
                "Please upload a PDF file.";

            return;

        }

        if (
            file.size === 0 ||
            file.size > MAX_PDF_BYTES
        ) {

            watermarkError.textContent =
                "Choose a PDF under 20 MB.";

            return;

        }

        if (!window.PDFLib) {

            watermarkError.textContent =
                "PDF library not loaded. " +
                "Check your internet connection.";

            return;

        }

        setProcessingState(true);

        processingStatus.textContent =
            "Reading PDF...";

        try {

            const bytes = new Uint8Array(
                await file.arrayBuffer()
            );

            const doc =
                await PDFLib.PDFDocument.load(bytes);

            const count = doc.getPageCount();

            if (
                count < 1 ||
                count > MAX_PAGES
            ) {

                throw new Error(
                    "PDF must contain 1 to 100 pages."
                );

            }

            selectedFile = file;

            pdfBytes = bytes;

            totalPDFPages = count;

            fileName.textContent =
                "File: " + file.name;

            pageCount.textContent = count;

            fileSize.textContent =
                formatSize(file.size);

            fileInfo.classList.remove("d-none");

            processingStatus.textContent =
                "PDF loaded successfully.";

        } catch (error) {

            watermarkError.textContent =
                "Unable to read PDF. " +
                "It may be damaged or encrypted. " +
                (error.message || "");

        } finally {

            setProcessingState(false);

        }

    }
);


// 9. CONVERT SELECTED COLOR TO RGB

function getWatermarkColor(value) {

    const { rgb } = PDFLib;

    switch (value) {

        case "red":
            return rgb(0.85, 0.15, 0.15);

        case "blue":
            return rgb(0.12, 0.35, 0.85);

        case "black":
            return rgb(0, 0, 0);

        default:
            return rgb(0.45, 0.45, 0.45);

    }

}


// 10. DRAW TEXT IN THE CENTER OF ONE PAGE

function drawWatermark(page, text, font, settings) {

    const { degrees } = PDFLib;

    const { width, height } = page.getSize();

    // Convert angle to radians for geometry
    const angleRadians =
        settings.angle * Math.PI / 180;

    const cos = Math.cos(angleRadians);

    const sin = Math.sin(angleRadians);

    // Available length through page center
    const availableTextWidth = Math.min(
        (width - 24) / Math.max(Math.abs(cos), 0.01),
        (height - 24) / Math.max(Math.abs(sin), 0.01)
    );

    // Determine text width at chosen font size
    const initialWidth =
        font.widthOfTextAtSize(
            text,
            settings.size
        );

    // Shrink long text to help fit on page
    const finalSize = Math.min(
        settings.size,
        settings.size *
            availableTextWidth /
            Math.max(initialWidth, 1)
    );

    const textWidth =
        font.widthOfTextAtSize(
            text,
            finalSize
        );

    // Approximate visual center of rotated text
    const centerX = width / 2;
    const centerY = height / 2;

    const x =
        centerX -
        (textWidth / 2) * cos +
        (finalSize * 0.35) * sin;

    const y =
        centerY -
        (textWidth / 2) * sin -
        (finalSize * 0.35) * cos;

    // Draw text onto PDF page
    page.drawText(text, {

        x: x,
        y: y,

        size: finalSize,

        font: font,

        color: settings.color,

        opacity: settings.opacity,

        rotate: degrees(settings.angle)

    });

}


// 11. GENERATE WATERMARKED PDF

async function generateWatermark() {

    if (
        isProcessing ||
        !pdfBytes ||
        !selectedFile
    ) {
        return;
    }

    clearResult();

    // Read watermark text
    const text = watermarkText.value.trim();

    // Standard Helvetica only supports basic text.
    if (
        !text ||
        !/^[\x20-\x7E]+$/.test(text)
    ) {

        watermarkError.textContent =
            "Enter watermark text using basic " +
            "English letters, numbers or punctuation.";

        return;

    }

    if (text.length > 50) {

        watermarkError.textContent =
            "Maximum 50 characters allowed.";

        return;

    }

    const selectedSize =
        Number(fontSize.value);

    const selectedOpacity =
        Number(opacity.value) / 100;

    const selectedAngle =
        Number(rotation.value);

    if (
        !Number.isFinite(selectedSize) ||
        selectedSize < 16 ||
        selectedSize > 80 ||
        !Number.isFinite(selectedOpacity) ||
        selectedOpacity < 0.05 ||
        selectedOpacity > 0.8 ||
        ![0, 45, -45, 90].includes(selectedAngle)
    ) {

        watermarkError.textContent =
            "Invalid watermark settings.";

        return;

    }

    setProcessingState(true);

    processingStatus.textContent =
        "Adding watermark to PDF...";

    try {

        const {
            PDFDocument,
            StandardFonts
        } = PDFLib;

        // Read original PDF
        const doc =
            await PDFDocument.load(pdfBytes);

        // Load standard Helvetica font
        const font =
            await doc.embedFont(
                StandardFonts.HelveticaBold
            );

        // Watermark settings object
        const settings = {

            size: selectedSize,

            opacity: selectedOpacity,

            angle: selectedAngle,

            color: getWatermarkColor(
                watermarkColor.value
            )

        };

        // Get all PDF pages
        const pages = doc.getPages();

        // Add watermark to every page
        pages.forEach(function(page) {

            drawWatermark(
                page,
                text,
                font,
                settings
            );

        });

        // Save PDF
        const newBytes = await doc.save();

        // Create PDF Blob
        const blob = new Blob(
            [newBytes],
            {
                type: "application/pdf"
            }
        );

        if (blob.size === 0) {

            throw new Error(
                "Generated PDF is empty."
            );

        }

        // Generate preview/download URL
        watermarkedURL =
            URL.createObjectURL(blob);

        pdfPreview.src = watermarkedURL;

        resultPages.textContent =
            pages.length + " Pages";

        resultSize.textContent =
            formatSize(blob.size);

        resultWatermark.textContent = text;


        // Generate safe output filename
        const safeName = selectedFile.name
            .replace(/\.pdf$/i, "")
            .replace(/[^a-zA-Z0-9_-]/g, "-")
            .slice(0, 70) || "document";

        downloadBtn.href = watermarkedURL;

        downloadBtn.download =
            safeName + "-watermarked.pdf";


        // Show result
        resultBox.classList.remove("d-none");

        processingStatus.textContent =
            "Watermark added successfully!";

    } catch (error) {

        watermarkError.textContent =
            "Watermark failed: " +
            (error.message || "Unknown error.");

        processingStatus.textContent = "";

    } finally {

        setProcessingState(false);

    }

}


// 12. GENERATE BUTTON CLICK

watermarkBtn.addEventListener(
    "click",
    generateWatermark
);


// 13. CLEAN UP ON PAGE EXIT

window.addEventListener(
    "pagehide",
    function() {

        if (watermarkedURL) {

            URL.revokeObjectURL(watermarkedURL);

        }

    }
);
