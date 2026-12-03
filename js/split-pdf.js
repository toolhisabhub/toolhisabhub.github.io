
/* ==========================================
   TOOLHISABHUB - SPLIT PDF TOOL
========================================== */

// 1. SELECT HTML ELEMENTS

const pdfInput =
    document.getElementById("pdfInput");

const fileInfo =
    document.getElementById("fileInfo");

const fileName =
    document.getElementById("fileName");

const totalPages =
    document.getElementById("totalPages");

const fileSize =
    document.getElementById("fileSize");

const splitMode =
    document.getElementById("splitMode");

const rangeBox =
    document.getElementById("rangeBox");

const pageRange =
    document.getElementById("pageRange");

const outputName =
    document.getElementById("outputName");

const splitBtn =
    document.getElementById("splitBtn");

const splitStatus =
    document.getElementById("splitStatus");

const extractResult =
    document.getElementById("extractResult");

const extractedPages =
    document.getElementById("extractedPages");

const resultSize =
    document.getElementById("resultSize");

const pdfPreview =
    document.getElementById("pdfPreview");

const downloadBtn =
    document.getElementById("downloadBtn");

const separateResult =
    document.getElementById("separateResult");

const separateSummary =
    document.getElementById("separateSummary");

const separateFiles =
    document.getElementById("separateFiles");

const splitError =
    document.getElementById("splitError");


// 2. APP STATE

let selectedFile = null;

let sourceBytes = null;

let pageCount = 0;

let generatedURLs = [];

let busy = false;

let operationVersion = 0;

const MAX_FILE_BYTES = 20 * 1024 * 1024;

const MAX_PAGES = 100;


// 3. FORMAT FILE SIZE

function formatSize(bytes) {

    if (bytes < 1024 * 1024) {

        return (bytes / 1024).toFixed(2) + " KB";

    }

    return (
        bytes / (1024 * 1024)
    ).toFixed(2) + " MB";

}


// 4. RELEASE OLD OUTPUTS

function clearResults() {

    operationVersion++;

    // Remove preview before revoking URLs
    pdfPreview.removeAttribute("src");

    downloadBtn.removeAttribute("href");

    extractResult.classList.add("d-none");

    separateResult.classList.add("d-none");

    separateFiles.replaceChildren();

    generatedURLs.forEach(function(url) {

        URL.revokeObjectURL(url);

    });

    generatedURLs = [];

    splitStatus.textContent = "";

    splitError.textContent = "";

}


// 5. RESET SELECTED FILE

function resetFile() {

    selectedFile = null;

    sourceBytes = null;

    pageCount = 0;

    fileInfo.classList.add("d-none");

    splitBtn.disabled = true;

}


// 6. HANDLE MODE CHANGE

splitMode.addEventListener(
    "change",
    function() {

        rangeBox.classList.toggle(
            "d-none",
            splitMode.value === "separate"
        );

        clearResults();

    }
);


// 7. HANDLE SETTINGS CHANGE

pageRange.addEventListener(
    "input",
    clearResults
);

outputName.addEventListener(
    "input",
    clearResults
);


// 8. LOAD PDF

pdfInput.addEventListener(
    "change",
    async function() {

        if (busy) {
            return;
        }

        clearResults();

        resetFile();

        const currentOperation = operationVersion;

        const file = pdfInput.files[0];

        if (!file) {
            return;
        }

        const isPDF =
            file.type === "application/pdf" ||
            file.name.toLowerCase().endsWith(".pdf");

        if (!isPDF) {

            splitError.textContent =
                "Please choose a PDF file.";

            return;

        }

        if (
            file.size === 0 ||
            file.size > MAX_FILE_BYTES
        ) {

            splitError.textContent =
                "Choose a PDF under 20 MB.";

            return;

        }

        if (!window.PDFLib) {

            splitError.textContent =
                "PDF library not loaded. " +
                "Check your internet connection.";

            return;

        }

        busy = true;

        pdfInput.disabled = true;

        splitBtn.disabled = true;

        splitStatus.textContent =
            "Reading your PDF...";

        try {

            const bytes =
                new Uint8Array(
                    await file.arrayBuffer()
                );

            // Read uploaded PDF
            const pdf =
                await PDFLib.PDFDocument.load(bytes);

            const count = pdf.getPageCount();

            if (
                count < 1 ||
                count > MAX_PAGES
            ) {

                throw new Error(
                    "PDF must contain 1 to 100 pages."
                );

            }

            if (
                currentOperation !== operationVersion
            ) {
                return;
            }

            selectedFile = file;

            sourceBytes = bytes;

            pageCount = count;

            fileName.textContent =
                "File: " + file.name;

            totalPages.textContent =
                pageCount;

            fileSize.textContent =
                formatSize(file.size);

            fileInfo.classList.remove("d-none");

            splitStatus.textContent =
                "PDF loaded successfully.";

        } catch (error) {

            splitError.textContent =
                "Unable to read PDF. " +
                "It may be encrypted or damaged. " +
                (error.message || "");

            resetFile();

        } finally {

            busy = false;

            pdfInput.disabled = false;

            splitBtn.disabled = !sourceBytes;

        }

    }
);


// 9. PARSE A PAGE RANGE

function parsePageRange(text, maxPages) {

    // Remove spaces around segments
    const parts = text.split(",");

    if (
        parts.length === 0 ||
        parts.length > MAX_PAGES
    ) {

        throw new Error(
            "Enter a valid page selection."
        );

    }

    const result = [];

    const seen = new Set();

    for (const rawPart of parts) {

        const part = rawPart.trim();

        // Accept "5" or "5-7"
        const match = part.match(
            /^(\d+)(?:\s*-\s*(\d+))?$/
        );

        if (!match) {

            throw new Error(
                "Invalid range. Example: 1,3,5-7"
            );

        }

        const start = Number(match[1]);

        const end = match[2]
            ? Number(match[2])
            : start;

        if (
            start < 1 ||
            end > maxPages ||
            end < start
        ) {

            throw new Error(
                "Page numbers must be between " +
                "1 and " + maxPages +
                " and ranges must be ascending."
            );

        }

        // Prevent extremely large expansions
        if (end - start + 1 > MAX_PAGES) {

            throw new Error(
                "Too many pages selected."
            );

        }

        for (let page = start; page <= end; page++) {

            if (!seen.has(page)) {

                seen.add(page);

                // Convert user page to zero-based index
                result.push(page - 1);

            }

        }

    }

    if (result.length === 0) {

        throw new Error(
            "Select at least one page."
        );

    }

    // Preserve the order entered by the user
    return result;

}


// 10. GET SAFE OUTPUT NAME

function getOutputName() {

    return outputName.value
        .trim()
        .replace(/[^a-zA-Z0-9_-]/g, "-")
        .slice(0, 80) ||
        "ToolHisabHub-Split";

}


// 11. CREATE A PDF WITH SELECTED PAGES

async function createSelectedPDF(
    sourcePDF,
    pageIndices
) {

    const newPDF =
        await PDFLib.PDFDocument.create();

    // Copy pages from original document
    const copiedPages =
        await newPDF.copyPages(
            sourcePDF,
            pageIndices
        );

    copiedPages.forEach(function(page) {

        newPDF.addPage(page);

    });

    // Return generated PDF bytes
    return await newPDF.save();

}


// 12. CREATE DOWNLOADABLE BLOB URL

function createPDFURL(pdfBytes) {

    const blob = new Blob(
        [pdfBytes],
        {
            type: "application/pdf"
        }
    );

    const url = URL.createObjectURL(blob);

    generatedURLs.push(url);

    return {
        blob,
        url
    };

}


// 13. EXTRACT SELECTED PAGES

async function extractSelectedPages(sourcePDF) {

    const indices = parsePageRange(
        pageRange.value,
        pageCount
    );

    splitStatus.textContent =
        "Extracting selected pages...";

    const pdfBytes = await createSelectedPDF(
        sourcePDF,
        indices
    );

    const output = createPDFURL(pdfBytes);

    const name =
        getOutputName() + ".pdf";

    extractedPages.textContent =
        indices.map(function(index) {
            return index + 1;
        }).join(", ");

    resultSize.textContent =
        formatSize(output.blob.size);

    pdfPreview.src = output.url;

    downloadBtn.href = output.url;

    downloadBtn.download = name;

    extractResult.classList.remove("d-none");

}


// 14. SPLIT INTO INDIVIDUAL PAGE PDFS

async function splitEveryPage(sourcePDF) {

    const fragment =
        document.createDocumentFragment();

    const safeName = getOutputName();

    for (
        let index = 0;
        index < pageCount;
        index++
    ) {

        splitStatus.textContent =
            "Splitting page " +
            (index + 1) +
            " of " + pageCount;

        // Copy only the current page
        const pdfBytes = await createSelectedPDF(
            sourcePDF,
            [index]
        );

        const output = createPDFURL(pdfBytes);

        const pageNumber =
            String(index + 1).padStart(2, "0");

        const name =
            safeName + "-page-" +
            pageNumber + ".pdf";


        // Create card for this page
        const card =
            document.createElement("div");

        card.className = "separate-file";

        const heading =
            document.createElement("h3");

        heading.textContent =
            "Page " + (index + 1);

        const details =
            document.createElement("p");

        details.textContent =
            name + " | " +
            formatSize(output.blob.size);

        const link =
            document.createElement("a");

        link.className =
            "btn btn-outline-primary w-100";

        link.href = output.url;

        link.download = name;

        link.textContent =
            "Download Page " + (index + 1);

        card.appendChild(heading);

        card.appendChild(details);

        card.appendChild(link);

        fragment.appendChild(card);

    }

    separateFiles.appendChild(fragment);

    separateSummary.textContent =
        pageCount +
        " separate PDF files generated.";

    separateResult.classList.remove("d-none");

}


// 15. MAIN SPLIT FUNCTION

async function splitPDF() {

    if (
        busy ||
        !sourceBytes ||
        !selectedFile
    ) {
        return;
    }

    clearResults();

    busy = true;

    splitBtn.disabled = true;

    pdfInput.disabled = true;

    splitMode.disabled = true;

    pageRange.disabled = true;

    outputName.disabled = true;

    splitBtn.textContent =
        "Processing PDF...";

    try {

        const sourcePDF =
            await PDFLib.PDFDocument.load(
                sourceBytes
            );

        if (splitMode.value === "extract") {

            await extractSelectedPages(sourcePDF);

        } else {

            await splitEveryPage(sourcePDF);

        }

        splitStatus.textContent =
            "PDF processing completed!";

    } catch (error) {

        // Remove incomplete results
        clearResults();

        splitError.textContent =
            error.message ||
            "PDF splitting failed.";

    } finally {

        busy = false;

        splitBtn.disabled = !sourceBytes;

        pdfInput.disabled = false;

        splitMode.disabled = false;

        pageRange.disabled = false;

        outputName.disabled = false;

        splitBtn.textContent = "Split PDF";

    }

}


// 16. SPLIT BUTTON EVENT

splitBtn.addEventListener(
    "click",
    splitPDF
);


// 17. CLEAN UP MEMORY

window.addEventListener(
    "pagehide",
    function() {

        generatedURLs.forEach(function(url) {

            URL.revokeObjectURL(url);

        });

    }
);
