
/* ==========================================
   TOOLHISABHUB - PDF TO JPG CONVERTER
========================================== */


// 1. SELECT HTML ELEMENTS

const pdfInput =
    document.getElementById("pdfInput");

const fileInfo =
    document.getElementById("fileInfo");

const qualityRange =
    document.getElementById("qualityRange");

const qualityValue =
    document.getElementById("qualityValue");

const renderScale =
    document.getElementById("renderScale");

const convertBtn =
    document.getElementById("convertBtn");

const progressBox =
    document.getElementById("progressBox");

const progressText =
    document.getElementById("progressText");

const progressBar =
    document.getElementById("progressBar");

const resultBox =
    document.getElementById("resultBox");

const resultSummary =
    document.getElementById("resultSummary");

const imagesContainer =
    document.getElementById("imagesContainer");

const downloadZipBtn =
    document.getElementById("downloadZipBtn");

const converterError =
    document.getElementById("converterError");


// 2. CONFIGURE PDF.JS WORKER

if (window.pdfjsLib) {

    pdfjsLib.GlobalWorkerOptions.workerSrc =
        "https://cdnjs.cloudflare.com/ajax/libs/" +
        "pdf.js/3.11.174/pdf.worker.min.js";

}


// 3. STORE FILES AND STATE

const MAX_PDF_BYTES = 20 * 1024 * 1024;

const MAX_PAGES = 20;

const MAX_CANVAS_PIXELS = 12000000;

let selectedPDF = null;

let convertedImages = [];

let isProcessing = false;

let operationVersion = 0;


// 4. FORMAT FILE SIZE

function formatSize(bytes) {

    if (bytes < 1024 * 1024) {

        return (bytes / 1024).toFixed(2) + " KB";

    }

    return (
        bytes / (1024 * 1024)
    ).toFixed(2) + " MB";

}


// 5. RELEASE OLD IMAGE URLS

function clearConvertedImages() {

    operationVersion++;

    convertedImages.forEach(function(item) {

        URL.revokeObjectURL(item.url);

    });

    convertedImages = [];

    imagesContainer.replaceChildren();

    resultBox.classList.add("d-none");

    progressBox.classList.add("d-none");

    converterError.textContent = "";

}


// 6. CLEAR RESULTS WHEN SETTINGS CHANGE

qualityRange.addEventListener(
    "input",
    function() {

        qualityValue.textContent =
            qualityRange.value + "%";

        clearConvertedImages();

    }
);

renderScale.addEventListener(
    "change",
    clearConvertedImages
);


// 7. HANDLE PDF UPLOAD

pdfInput.addEventListener(
    "change",
    function() {

        clearConvertedImages();

        selectedPDF = null;

        convertBtn.disabled = true;

        fileInfo.classList.add("d-none");

        const file = pdfInput.files[0];

        if (!file) {
            return;
        }

        const validPDF =
            file.type === "application/pdf" ||
            file.name.toLowerCase().endsWith(".pdf");

        if (!validPDF) {

            converterError.textContent =
                "Please choose a PDF file.";

            return;

        }

        if (
            file.size === 0 ||
            file.size > MAX_PDF_BYTES
        ) {

            converterError.textContent =
                "Select a PDF under 20 MB.";

            return;

        }

        selectedPDF = file;

        fileInfo.textContent =
            "Selected: " + file.name +
            " | Size: " + formatSize(file.size);

        fileInfo.classList.remove("d-none");

        convertBtn.disabled = isProcessing;

    }
);


// 8. UPDATE PROGRESS BAR

function updateProgress(current, total) {

    const percent = Math.round(
        (current / total) * 100
    );

    progressBar.style.width = percent + "%";

    progressBar.textContent = percent + "%";

    progressBar.setAttribute(
        "aria-valuenow",
        percent
    );

    progressText.textContent =
        "Converted " + current +
        " of " + total + " pages";

}


// 9. CONVERT CANVAS INTO JPG BLOB

function canvasToJPG(canvas, quality) {

    return new Promise(function(resolve, reject) {

        canvas.toBlob(
            function(blob) {

                if (
                    !blob ||
                    blob.type !== "image/jpeg"
                ) {

                    reject(
                        new Error(
                            "JPG conversion failed."
                        )
                    );

                    return;

                }

                resolve(blob);

            },
            "image/jpeg",
            quality
        );

    });

}


// 10. CREATE A JPG RESULT CARD

function createImageCard(item) {

    const card =
        document.createElement("div");

    card.className = "jpg-card";


    // Image preview
    const image =
        document.createElement("img");

    image.src = item.url;

    image.alt =
        "Converted PDF page " + item.page;


    // Page heading
    const title =
        document.createElement("h3");

    title.textContent =
        "Page " + item.page;


    // File details
    const details =
        document.createElement("p");

    details.textContent =
        item.name + " | " +
        formatSize(item.blob.size);


    // Individual download button
    const download =
        document.createElement("a");

    download.className =
        "btn btn-outline-primary w-100";

    download.href = item.url;

    download.download = item.name;

    download.textContent = "Download JPG";


    // Add everything to card
    card.appendChild(image);

    card.appendChild(title);

    card.appendChild(details);

    card.appendChild(download);

    return card;

}


// 11. MAIN PDF TO JPG CONVERSION

async function convertPDF() {

    if (
        isProcessing ||
        !selectedPDF
    ) {
        return;
    }


    // Check PDF.js library
    if (!window.pdfjsLib) {

        converterError.textContent =
            "PDF.js is not loaded. " +
            "Check your internet connection.";

        return;

    }


    clearConvertedImages();

    const currentOperation = operationVersion;

    const file = selectedPDF;

    isProcessing = true;

    convertBtn.disabled = true;

    pdfInput.disabled = true;

    qualityRange.disabled = true;

    renderScale.disabled = true;

    convertBtn.textContent =
        "Converting PDF...";


    // Show progress
    progressBox.classList.remove("d-none");

    updateProgress(0, 1);

    progressText.textContent =
        "Reading PDF...";

    let pdfDocument = null;

    const generated = [];


    try {

        // Read PDF file as binary data
        const arrayBuffer =
            await file.arrayBuffer();

        // Pass data to PDF.js
        const loadingTask = pdfjsLib.getDocument({
            data: new Uint8Array(arrayBuffer)
        });

        pdfDocument = await loadingTask.promise;


        // Validate page count
        const totalPages =
            pdfDocument.numPages;

        if (
            totalPages < 1 ||
            totalPages > MAX_PAGES
        ) {

            throw new Error(
                "This tool supports PDFs " +
                "with 1 to 20 pages."
            );

        }


        // Read user settings
        const scale =
            Number(renderScale.value);

        const quality =
            Number(qualityRange.value) / 100;


        // Process PDF pages one at a time
        for (
            let pageNumber = 1;
            pageNumber <= totalPages;
            pageNumber++
        ) {

            if (
                currentOperation !== operationVersion
            ) {
                return;
            }


            progressText.textContent =
                "Processing page " +
                pageNumber + " of " +
                totalPages;


            // Get current PDF page
            const page =
                await pdfDocument.getPage(pageNumber);


            // Determine output dimensions
            const viewport =
                page.getViewport({ scale: scale });


            // Browser memory protection
            if (
                viewport.width *
                viewport.height >
                MAX_CANVAS_PIXELS
            ) {

                throw new Error(
                    "Page resolution is too large. " +
                    "Select a lower render resolution."
                );

            }


            // Create canvas
            const canvas =
                document.createElement("canvas");

            canvas.width =
                Math.ceil(viewport.width);

            canvas.height =
                Math.ceil(viewport.height);


            // Get canvas drawing context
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


            // Render PDF page onto canvas
            await page.render({
                canvasContext: context,
                viewport: viewport
            }).promise;


            // Convert rendered canvas to JPG
            const jpgBlob =
                await canvasToJPG(
                    canvas,
                    quality
                );


            // Create temporary JPG URL
            const jpgURL =
                URL.createObjectURL(jpgBlob);


            // Name pages in correct order
            const fileName =
                "page-" +
                String(pageNumber).padStart(2, "0") +
                ".jpg";


            // Store generated JPG
            generated.push({

                page: pageNumber,

                name: fileName,

                blob: jpgBlob,

                url: jpgURL

            });


            // Release canvas resources
            canvas.width = 0;

            canvas.height = 0;

            page.cleanup();


            // Update progress
            updateProgress(
                pageNumber,
                totalPages
            );

        }


        // Stop if user changed file/settings
        if (
            currentOperation !== operationVersion
        ) {
            return;
        }


        // Save converted images
        convertedImages = generated;


        // Render JPG cards
        const fragment =
            document.createDocumentFragment();

        convertedImages.forEach(function(item) {

            fragment.appendChild(
                createImageCard(item)
            );

        });

        imagesContainer.appendChild(fragment);


        // Display result summary
        resultSummary.textContent =
            convertedImages.length +
            " JPG images generated successfully.";


        resultBox.classList.remove("d-none");

        progressText.textContent =
            "Conversion completed!";


    } catch (error) {

        if (
            currentOperation === operationVersion
        ) {

            converterError.textContent =
                error.message ||
                "PDF conversion failed.";

            progressBox.classList.add("d-none");

        }

    } finally {

        // Release any temporary URLs
        // not retained for the result
        generated.forEach(function(item) {

            if (!convertedImages.includes(item)) {

                URL.revokeObjectURL(item.url);

            }

        });


        // Release PDF.js document resources
        if (pdfDocument) {

            await pdfDocument.destroy();

        }


        isProcessing = false;

        pdfInput.disabled = false;

        qualityRange.disabled = false;

        renderScale.disabled = false;

        convertBtn.disabled = !selectedPDF;

        convertBtn.textContent =
            "Convert PDF to JPG";

    }

}


// 12. CONVERT BUTTON

convertBtn.addEventListener(
    "click",
    convertPDF
);


// 13. DOWNLOAD ALL JPG IMAGES AS ZIP

downloadZipBtn.addEventListener(
    "click",
    async function() {

        if (
            convertedImages.length === 0
        ) {
            return;
        }


        // Check JSZip library
        if (!window.JSZip) {

            converterError.textContent =
                "JSZip library not loaded.";

            return;

        }


        downloadZipBtn.disabled = true;

        downloadZipBtn.textContent =
            "Creating ZIP...";

        try {

            // Create ZIP object
            const zip = new JSZip();


            // Add each JPG image to ZIP
            convertedImages.forEach(function(item) {

                zip.file(
                    item.name,
                    item.blob
                );

            });


            // Generate ZIP file
            const zipBlob =
                await zip.generateAsync({
                    type: "blob"
                });


            // Create temporary download URL
            const zipURL =
                URL.createObjectURL(zipBlob);


            // Create temporary download link
            const link =
                document.createElement("a");

            link.href = zipURL;

            link.download =
                "ToolHisabHub-PDF-to-JPG.zip";

            document.body.appendChild(link);

            link.click();

            link.remove();


            // Release temporary URL later
            setTimeout(function() {

                URL.revokeObjectURL(zipURL);

            }, 60000);


        } catch (error) {

            converterError.textContent =
                "Unable to create ZIP file.";

        } finally {

            downloadZipBtn.disabled = false;

            downloadZipBtn.textContent =
                "Download All JPGs as ZIP";

        }

    }
);


// 14. CLEAN UP OBJECT URLS

window.addEventListener(
    "pagehide",
    function() {

        convertedImages.forEach(function(item) {

            URL.revokeObjectURL(item.url);

        });

    }
);
