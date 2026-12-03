
/* ==========================================
   TOOLHISABHUB - JPG TO PDF CONVERTER
========================================== */


// 1. SELECT HTML ELEMENTS

const jpgInput =
    document.getElementById("jpgInput");

const imagesContainer =
    document.getElementById("imagesContainer");

const imageCount =
    document.getElementById("imageCount");

const clearImagesBtn =
    document.getElementById("clearImagesBtn");

const pageOrientation =
    document.getElementById("pageOrientation");

const pdfFileName =
    document.getElementById("pdfFileName");

const convertBtn =
    document.getElementById("convertBtn");

const processingStatus =
    document.getElementById("processingStatus");

const resultBox =
    document.getElementById("resultBox");

const resultPages =
    document.getElementById("resultPages");

const resultSize =
    document.getElementById("resultSize");

const pdfPreview =
    document.getElementById("pdfPreview");

const downloadBtn =
    document.getElementById("downloadBtn");

const jpgError =
    document.getElementById("jpgError");


// 2. STORE SELECTED IMAGES

let selectedImages = [];

let pdfURL = null;

let taskVersion = 0;

let busy = false;

const MAX_FILES = 15;
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const MAX_TOTAL_BYTES = 40 * 1024 * 1024;


// 3. FORMAT FILE SIZE

function formatSize(bytes) {

    if (bytes < 1024 * 1024) {
        return (bytes / 1024).toFixed(2) + " KB";
    }

    return (bytes / (1024 * 1024))
        .toFixed(2) + " MB";

}


// 4. CLEAR PREVIOUS PDF

function clearPDF() {

    taskVersion++;

    resultBox.classList.add("d-none");

    pdfPreview.removeAttribute("src");

    downloadBtn.removeAttribute("href");

    processingStatus.textContent = "";

    if (pdfURL) {

        URL.revokeObjectURL(pdfURL);

        pdfURL = null;

    }

}


// 5. ENABLE / DISABLE BUTTONS

function updateButtons() {

    convertBtn.disabled =
        busy || selectedImages.length === 0;

    clearImagesBtn.disabled =
        busy || selectedImages.length === 0;

}


// 6. CREATE A SMALL ACTION BUTTON

function createButton(text, action, disabled = false) {

    const button = document.createElement("button");

    button.type = "button";

    button.className =
        "btn btn-outline-primary btn-sm";

    button.textContent = text;

    button.disabled = disabled || busy;

    button.addEventListener("click", action);

    return button;

}


// 7. RENDER SELECTED IMAGES

function renderImages() {

    imagesContainer.innerHTML = "";

    imageCount.textContent =
        selectedImages.length + " Images";

    if (selectedImages.length === 0) {

        const message = document.createElement("p");

        message.className = "text-muted";

        message.textContent =
            "No images selected yet.";

        imagesContainer.appendChild(message);

        updateButtons();

        return;

    }

    selectedImages.forEach(function(item, index) {

        // Outer image card
        const card = document.createElement("div");

        card.className = "image-card";


        // Image preview
        const preview = document.createElement("img");

        preview.src = item.url;

        preview.alt = "Preview of " + item.file.name;


        // Image details
        const details = document.createElement("div");

        details.className = "image-details";

        const title = document.createElement("h3");

        title.textContent =
            (index + 1) + ". " + item.file.name;

        const size = document.createElement("p");

        size.textContent =
            formatSize(item.file.size) +
            " | PDF Page " + (index + 1);

        details.appendChild(title);
        details.appendChild(size);


        // Action buttons
        const actions = document.createElement("div");

        actions.className = "image-actions";


        // Move image UP
        const upBtn = createButton(
            "Up",
            function() {
                moveImage(index, index - 1);
            },
            index === 0
        );


        // Move image DOWN
        const downBtn = createButton(
            "Down",
            function() {
                moveImage(index, index + 1);
            },
            index === selectedImages.length - 1
        );


        // Remove image
        const removeBtn = createButton(
            "Remove",
            function() {
                removeImage(index);
            }
        );

        removeBtn.className =
            "btn btn-outline-danger btn-sm";


        actions.appendChild(upBtn);
        actions.appendChild(downBtn);
        actions.appendChild(removeBtn);


        card.appendChild(preview);
        card.appendChild(details);
        card.appendChild(actions);

        imagesContainer.appendChild(card);

    });

    updateButtons();

}


// 8. MOVE IMAGE TO A NEW POSITION

function moveImage(fromIndex, toIndex) {

    if (busy) {
        return;
    }

    if (
        toIndex < 0 ||
        toIndex >= selectedImages.length
    ) {
        return;
    }

    // Remove image from old position
    const [item] = selectedImages.splice(
        fromIndex,
        1
    );

    // Insert image at new position
    selectedImages.splice(
        toIndex,
        0,
        item
    );

    clearPDF();

    renderImages();

}


// 9. REMOVE AN IMAGE

function removeImage(index) {

    if (busy) {
        return;
    }

    const [item] = selectedImages.splice(
        index,
        1
    );

    if (item) {
        URL.revokeObjectURL(item.url);
    }

    clearPDF();

    renderImages();

}


// 10. CLEAR ALL IMAGES

function clearAllImages() {

    if (busy) {
        return;
    }

    selectedImages.forEach(function(item) {

        URL.revokeObjectURL(item.url);

    });

    selectedImages = [];

    jpgInput.value = "";

    clearPDF();

    jpgError.textContent = "";

    renderImages();

}

clearImagesBtn.addEventListener(
    "click",
    clearAllImages
);


// 11. HANDLE JPG UPLOAD

jpgInput.addEventListener("change", function() {

    if (busy) {
        return;
    }

    jpgError.textContent = "";

    const files = Array.from(jpgInput.files);

    if (files.length === 0) {
        return;
    }

    // Validate individual files
    const invalidFile = files.find(function(file) {

        const validType =
            file.type === "image/jpeg";

        return (
            !validType ||
            file.size === 0 ||
            file.size > MAX_FILE_BYTES
        );

    });

    if (invalidFile) {

        jpgError.textContent =
            "Only JPG/JPEG files up to 10 MB " +
            "each are supported.";

        jpgInput.value = "";

        return;

    }


    // Validate total number of images
    if (
        selectedImages.length + files.length >
        MAX_FILES
    ) {

        jpgError.textContent =
            "Maximum 15 images allowed.";

        jpgInput.value = "";

        return;

    }


    // Validate total upload size
    const oldBytes = selectedImages.reduce(
        function(sum, item) {
            return sum + item.file.size;
        },
        0
    );

    const newBytes = files.reduce(
        function(sum, file) {
            return sum + file.size;
        },
        0
    );

    if (oldBytes + newBytes > MAX_TOTAL_BYTES) {

        jpgError.textContent =
            "Total images must not exceed 40 MB.";

        jpgInput.value = "";

        return;

    }


    // Add selected images to our array
    files.forEach(function(file) {

        const url = URL.createObjectURL(file);

        selectedImages.push({
            file: file,
            url: url
        });

    });


    // Allow adding same files again later
    jpgInput.value = "";

    clearPDF();

    renderImages();

});


// 12. LOAD JPG IMAGE DIMENSIONS

function loadImageDimensions(file) {

    return new Promise(function(resolve, reject) {

        const img = new Image();

        const tempURL = URL.createObjectURL(file);

        img.onload = function() {

            URL.revokeObjectURL(tempURL);

            resolve({
                width: img.naturalWidth,
                height: img.naturalHeight
            });

        };

        img.onerror = function() {

            URL.revokeObjectURL(tempURL);

            reject(
                new Error(
                    "Could not read JPG: " + file.name
                )
            );

        };

        img.src = tempURL;

    });

}


// 13. CREATE PDF

async function generatePDF() {

    if (busy || selectedImages.length === 0) {
        return;
    }

    if (
        !window.jspdf ||
        !window.jspdf.jsPDF
    ) {

        jpgError.textContent =
            "PDF library is not loaded. " +
            "Check your internet connection.";

        return;

    }

    // Remove previous result
    clearPDF();

    const currentTask = taskVersion;

    jpgError.textContent = "";

    busy = true;

    convertBtn.textContent = "Generating PDF...";

    jpgInput.disabled = true;
    pageOrientation.disabled = true;
    pdfFileName.disabled = true;

    updateButtons();
    renderImages();


    try {

        const { jsPDF } = window.jspdf;

        const orientation = pageOrientation.value;

        const doc = new jsPDF({
            orientation: orientation,
            unit: "mm",
            format: "a4",
            compress: true
        });

        const pageWidth =
            doc.internal.pageSize.getWidth();

        const pageHeight =
            doc.internal.pageSize.getHeight();

        const margin = 8;

        const availableWidth =
            pageWidth - 2 * margin;

        const availableHeight =
            pageHeight - 2 * margin;


        // One image per PDF page
        for (
            let index = 0;
            index < selectedImages.length;
            index++
        ) {

            const file = selectedImages[index].file;

            processingStatus.textContent =
                "Processing image " +
                (index + 1) + " of " +
                selectedImages.length;


            // Read image dimensions
            const dimensions =
                await loadImageDimensions(file);

            if (
                dimensions.width <= 0 ||
                dimensions.height <= 0
            ) {

                throw new Error(
                    "Invalid image dimensions."
                );

            }


            // Add another page after first image
            if (index > 0) {

                doc.addPage();

            }


            // Preserve aspect ratio
            const scale = Math.min(
                availableWidth / dimensions.width,
                availableHeight / dimensions.height
            );

            const drawWidth =
                dimensions.width * scale;

            const drawHeight =
                dimensions.height * scale;


            // Center the image
            const x =
                (pageWidth - drawWidth) / 2;

            const y =
                (pageHeight - drawHeight) / 2;


            // Read original JPEG bytes
            const bytes = new Uint8Array(
                await file.arrayBuffer()
            );


            // Insert image into current PDF page
            doc.addImage(
                bytes,
                "JPEG",
                x,
                y,
                drawWidth,
                drawHeight
            );

        }


        // Get final PDF file
        const blob = doc.output("blob");

        if (!blob || blob.size === 0) {

            throw new Error(
                "Unable to generate PDF."
            );

        }

        if (currentTask !== taskVersion) {
            return;
        }


        // Create temporary PDF URL
        pdfURL = URL.createObjectURL(blob);

        pdfPreview.src = pdfURL;


        // Show pages and file size
        resultPages.textContent =
            selectedImages.length + " Pages";

        resultSize.textContent =
            formatSize(blob.size);


        // Use a safe download filename
        const baseName = pdfFileName.value
            .trim()
            .replace(/[^a-zA-Z0-9_-]/g, "-")
            .slice(0, 80) || "ToolHisabHub-Images";

        downloadBtn.href = pdfURL;

        downloadBtn.download =
            baseName + ".pdf";


        // Display result
        resultBox.classList.remove("d-none");

        processingStatus.textContent = "";

    } catch (error) {

        jpgError.textContent =
            error.message ||
            "PDF generation failed.";

        processingStatus.textContent = "";

    } finally {

        busy = false;

        convertBtn.textContent =
            "Convert Images to PDF";

        jpgInput.disabled = false;
        pageOrientation.disabled = false;
        pdfFileName.disabled = false;

        renderImages();

    }

}


// 14. BUTTON EVENT

convertBtn.addEventListener(
    "click",
    generatePDF
);


// 15. CLEAR PDF IF SETTINGS CHANGE

pageOrientation.addEventListener(
    "change",
    clearPDF
);

pdfFileName.addEventListener(
    "input",
    clearPDF
);


// 16. CLEAN UP TEMPORARY URLS

window.addEventListener(
    "pagehide",
    function() {

        selectedImages.forEach(function(item) {

            URL.revokeObjectURL(item.url);

        });

        if (pdfURL) {

            URL.revokeObjectURL(pdfURL);

        }

    }
);


// 17. INITIAL DISPLAY

renderImages();
