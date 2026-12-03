
/* ==========================================
   TOOLHISABHUB - PDF PAGE REORDER
========================================== */


// 1. SELECT ELEMENTS

const pdfInput =
    document.getElementById("pdfInput");

const fileInfo =
    document.getElementById("fileInfo");

const fileName =
    document.getElementById("fileName");

const totalPages =
    document.getElementById("totalPages");

const originalSize =
    document.getElementById("originalSize");

const pagesBox =
    document.getElementById("pagesBox");

const pagesContainer =
    document.getElementById("pagesContainer");

const resetBtn =
    document.getElementById("resetBtn");

const settingsBox =
    document.getElementById("settingsBox");

const outputName =
    document.getElementById("outputName");

const reorderBtn =
    document.getElementById("reorderBtn");

const statusMessage =
    document.getElementById("statusMessage");

const resultBox =
    document.getElementById("resultBox");

const resultOrder =
    document.getElementById("resultOrder");

const resultSize =
    document.getElementById("resultSize");

const pdfPreview =
    document.getElementById("pdfPreview");

const downloadBtn =
    document.getElementById("downloadBtn");

const reorderError =
    document.getElementById("reorderError");


// 2. SET PDF.JS WORKER

if (window.pdfjsLib) {

    pdfjsLib.GlobalWorkerOptions.workerSrc =
        "https://cdnjs.cloudflare.com/ajax/libs/" +
        "pdf.js/3.11.174/pdf.worker.min.js";

}


// 3. APPLICATION STATE

let selectedFile = null;

let sourceBytes = null;

let pageOrder = [];

let thumbnails = [];

let generatedURL = null;

let busy = false;

const MAX_FILE_SIZE = 20 * 1024 * 1024;

const MAX_PAGES = 60;


// 4. FORMAT FILE SIZE

function formatSize(bytes) {

    if (bytes < 1024 * 1024) {

        return (bytes / 1024).toFixed(2) +
            " KB";

    }

    return (
        bytes / (1024 * 1024)
    ).toFixed(2) + " MB";

}


// 5. CLEAR PREVIOUS RESULT

function clearResult() {

    resultBox.classList.add("d-none");

    pdfPreview.removeAttribute("src");

    downloadBtn.removeAttribute("href");

    if (generatedURL) {

        URL.revokeObjectURL(generatedURL);

        generatedURL = null;

    }

}


// 6. DISABLE BUTTONS WHEN BUSY

function updateControls() {

    pdfInput.disabled = busy;

    outputName.disabled = busy;

    resetBtn.disabled =
        busy || pageOrder.length === 0;

    reorderBtn.disabled =
        busy || pageOrder.length === 0;

}


// 7. CREATE PAGE ACTION BUTTON

function makeButton(label, callback, disabled) {

    const button =
        document.createElement("button");

    button.type = "button";

    button.className =
        "btn btn-outline-primary btn-sm";

    button.textContent = label;

    button.disabled = disabled || busy;

    button.addEventListener(
        "click",
        callback
    );

    return button;

}


// 8. RENDER PAGE CARDS

function renderPageCards() {

    pagesContainer.replaceChildren();

    pageOrder.forEach(function(pageIndex, position) {

        const card =
            document.createElement("div");

        card.className = "page-card";


        // Thumbnail container
        const thumbnailBox =
            document.createElement("div");

        thumbnailBox.className =
            "page-thumbnail";


        // Page image
        const image =
            document.createElement("img");

        image.src = thumbnails[pageIndex];

        image.alt =
            "Preview of original page " +
            (pageIndex + 1);

        thumbnailBox.appendChild(image);


        // Original page number
        const heading =
            document.createElement("h3");

        heading.textContent =
            "Page " + (pageIndex + 1);


        // New position
        const description =
            document.createElement("p");

        description.textContent =
            "New Position: " +
            (position + 1);


        // Action buttons
        const actions =
            document.createElement("div");

        actions.className = "page-actions";


        const upButton = makeButton(
            "Up",
            function() {

                movePage(
                    position,
                    position - 1
                );

            },
            position === 0
        );


        const downButton = makeButton(
            "Down",
            function() {

                movePage(
                    position,
                    position + 1
                );

            },
            position === pageOrder.length - 1
        );


        actions.appendChild(upButton);

        actions.appendChild(downButton);


        // Assemble card
        card.appendChild(thumbnailBox);

        card.appendChild(heading);

        card.appendChild(description);

        card.appendChild(actions);

        pagesContainer.appendChild(card);

    });

    updateControls();

}


// 9. MOVE PAGE UP OR DOWN

function movePage(fromIndex, toIndex) {

    if (busy) {
        return;
    }

    if (
        toIndex < 0 ||
        toIndex >= pageOrder.length
    ) {
        return;
    }


    // Swap page indices
    const temp = pageOrder[fromIndex];

    pageOrder[fromIndex] =
        pageOrder[toIndex];

    pageOrder[toIndex] = temp;


    // Remove old PDF and refresh cards
    clearResult();

    renderPageCards();

}


// 10. RESET ORIGINAL PAGE ORDER

function resetOrder() {

    if (busy) {
        return;
    }

    pageOrder = pageOrder
        .slice()
        .sort(function(a, b) {
            return a - b;
        });

    clearResult();

    renderPageCards();

}

resetBtn.addEventListener(
    "click",
    resetOrder
);


// 11. GENERATE A PAGE THUMBNAIL

async function createThumbnail(pdfDocument, pageNumber) {

    const page =
        await pdfDocument.getPage(pageNumber);

    // Small scale keeps thumbnails lightweight
    const viewport =
        page.getViewport({
            scale: 0.4
        });


    const canvas =
        document.createElement("canvas");

    canvas.width =
        Math.ceil(viewport.width);

    canvas.height =
        Math.ceil(viewport.height);


    const context =
        canvas.getContext("2d", {
            alpha: false
        });

    if (!context) {

        throw new Error(
            "Canvas is unavailable."
        );

    }

    // White background
    context.fillStyle = "#ffffff";

    context.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );


    // Render page image
    await page.render({
        canvasContext: context,
        viewport: viewport
    }).promise;


    // Convert thumbnail to data URL
    const imageURL =
        canvas.toDataURL("image/jpeg", 0.65);


    // Release canvas memory
    canvas.width = 0;

    canvas.height = 0;

    page.cleanup();

    return imageURL;

}


// 12. READ PDF UPLOAD

async function loadPDF(file) {

    if (
        !window.PDFLib ||
        !window.pdfjsLib
    ) {

        throw new Error(
            "PDF libraries did not load. " +
            "Check your internet connection."
        );

    }


    const bytes =
        new Uint8Array(
            await file.arrayBuffer()
        );


    // Read PDF with pdf-lib
    const sourcePDF =
        await PDFLib.PDFDocument.load(bytes);

    const count =
        sourcePDF.getPageCount();


    if (
        count < 1 ||
        count > MAX_PAGES
    ) {

        throw new Error(
            "PDF must have 1 to 60 pages."
        );

    }


    // PDF.js can transfer/detach its input data,
    // so pass a separate copy.
    const loadingTask =
        pdfjsLib.getDocument({
            data: bytes.slice()
        });

    let previewPDF = null;

    try {

        previewPDF = await loadingTask.promise;

        const generatedThumbnails = [];

        // Create one thumbnail per page
        for (
            let page = 1;
            page <= count;
            page++
        ) {

            statusMessage.textContent =
                "Creating thumbnail " +
                page + " of " + count;

            const thumbnail =
                await createThumbnail(
                    previewPDF,
                    page
                );

            generatedThumbnails.push(thumbnail);

        }


        return {
            bytes,
            count,
            generatedThumbnails
        };

    } finally {

        if (previewPDF) {

            await previewPDF.destroy();

        } else {

            await loadingTask.destroy();

        }

    }

}


// 13. UPLOAD EVENT

pdfInput.addEventListener(
    "change",
    async function() {

        if (busy) {
            return;
        }


        const file = pdfInput.files[0];

        clearResult();

        selectedFile = null;

        sourceBytes = null;

        pageOrder = [];

        thumbnails = [];

        pagesContainer.replaceChildren();

        pagesBox.classList.add("d-none");

        settingsBox.classList.add("d-none");

        fileInfo.classList.add("d-none");

        reorderError.textContent = "";

        statusMessage.textContent = "";

        updateControls();


        if (!file) {
            return;
        }


        const validPDF =
            file.type === "application/pdf" ||
            file.name.toLowerCase().endsWith(".pdf");

        if (!validPDF) {

            reorderError.textContent =
                "Please upload a PDF file.";

            return;

        }


        if (
            file.size === 0 ||
            file.size > MAX_FILE_SIZE
        ) {

            reorderError.textContent =
                "Choose a PDF up to 20 MB.";

            return;

        }


        busy = true;

        updateControls();

        try {

            statusMessage.textContent =
                "Reading PDF...";


            const result =
                await loadPDF(file);


            // Save uploaded document data
            selectedFile = file;

            sourceBytes = result.bytes;

            thumbnails =
                result.generatedThumbnails;


            // 0-based original page indices
            pageOrder = Array.from(
                { length: result.count },
                function(_, index) {
                    return index;
                }
            );


            fileName.textContent =
                "File: " + file.name;

            totalPages.textContent =
                result.count;

            originalSize.textContent =
                formatSize(file.size);


            fileInfo.classList.remove("d-none");

            pagesBox.classList.remove("d-none");

            settingsBox.classList.remove("d-none");

            statusMessage.textContent =
                "PDF loaded. Arrange pages below.";

        } catch (error) {

            reorderError.textContent =
                "Unable to load PDF: " +
                (
                    error.message ||
                    "Unknown error."
                );

            statusMessage.textContent = "";

        } finally {

            busy = false;

            renderPageCards();

        }

    }
);


// 14. GENERATE REORDERED PDF

async function generateReorderedPDF() {

    if (
        busy ||
        !sourceBytes ||
        pageOrder.length === 0
    ) {
        return;
    }


    clearResult();

    reorderError.textContent = "";

    busy = true;

    reorderBtn.textContent =
        "Generating PDF...";

    updateControls();

    renderPageCards();


    try {

        statusMessage.textContent =
            "Reordering PDF pages...";


        // Load original PDF
        const sourcePDF =
            await PDFLib.PDFDocument.load(
                sourceBytes
            );


        // Create blank output PDF
        const newPDF =
            await PDFLib.PDFDocument.create();


        // Copy pages in CURRENT order
        const copiedPages =
            await newPDF.copyPages(
                sourcePDF,
                pageOrder
            );


        copiedPages.forEach(function(page) {

            newPDF.addPage(page);

        });


        // Generate PDF bytes
        const outputBytes =
            await newPDF.save();


        const blob = new Blob(
            [outputBytes],
            {
                type: "application/pdf"
            }
        );


        if (blob.size === 0) {

            throw new Error(
                "Generated PDF is empty."
            );

        }


        // Preview URL
        generatedURL =
            URL.createObjectURL(blob);

        pdfPreview.src = generatedURL;


        // Display original page numbers in new order
        resultOrder.textContent =
            pageOrder.map(function(index) {

                return index + 1;

            }).join(", ");


        resultSize.textContent =
            formatSize(blob.size);


        // Clean output filename
        const safeName = outputName.value
            .trim()
            .replace(/[^a-zA-Z0-9_-]/g, "-")
            .slice(0, 80) ||
            "ToolHisabHub-Reordered";


        downloadBtn.href = generatedURL;

        downloadBtn.download =
            safeName + ".pdf";


        resultBox.classList.remove("d-none");

        statusMessage.textContent =
            "PDF reordered successfully!";

    } catch (error) {

        reorderError.textContent =
            "Reorder failed: " +
            (
                error.message ||
                "Unknown error."
            );

        statusMessage.textContent = "";

    } finally {

        busy = false;

        reorderBtn.textContent =
            "Reorder PDF & Download";

        renderPageCards();

    }

}


// 15. GENERATE BUTTON EVENT

reorderBtn.addEventListener(
    "click",
    generateReorderedPDF
);


// 16. CLEAR OLD RESULT ON NAME CHANGE

outputName.addEventListener(
    "input",
    function() {

        if (!busy) {

            clearResult();

        }

    }
);


// 17. CLEAN UP URL ON PAGE EXIT

window.addEventListener(
    "pagehide",
    function() {

        if (generatedURL) {

            URL.revokeObjectURL(generatedURL);

        }

    }
);


// 18. INITIAL BUTTON STATE

updateControls();
