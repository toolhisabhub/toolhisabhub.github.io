
/* ==========================================
   TOOLHISABHUB - IMAGE TO PDF UNDER 200 KB
========================================== */


// 1. SELECT HTML ELEMENTS

const imageInput =
    document.getElementById("imageInput");

const targetKBInput =
    document.getElementById("targetKB");

const convertBtn =
    document.getElementById("convertBtn");

const originalBox =
    document.getElementById("originalBox");

const originalPreview =
    document.getElementById("originalPreview");

const originalInfo =
    document.getElementById("originalInfo");

const processingStatus =
    document.getElementById("processingStatus");

const resultBox =
    document.getElementById("resultBox");

const resultOriginal =
    document.getElementById("resultOriginal");

const resultPDFSize =
    document.getElementById("resultPDFSize");

const limitStatus =
    document.getElementById("limitStatus");

const pdfPreview =
    document.getElementById("pdfPreview");

const sizeWarning =
    document.getElementById("sizeWarning");

const downloadBtn =
    document.getElementById("downloadBtn");

const converterError =
    document.getElementById("converterError");


// 2. VARIABLES

let selectedFile = null;

let originalURL = null;

let pdfURL = null;

// Prevent outdated results after input changes
let taskVersion = 0;

const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;


// 3. FORMAT FILE SIZE

function formatKB(bytes) {

    return (bytes / 1024).toFixed(2) + " KB";

}


// 4. REMOVE OLD PDF RESULT

function clearPDFResult() {

    taskVersion++;

    resultBox.classList.add("d-none");

    pdfPreview.removeAttribute("src");

    downloadBtn.removeAttribute("href");

    converterError.textContent = "";

    processingStatus.textContent = "";

    if (pdfURL) {

        URL.revokeObjectURL(pdfURL);

        pdfURL = null;

    }

}


// 5. HANDLE IMAGE UPLOAD

imageInput.addEventListener(
    "change",
    function() {

        clearPDFResult();

        selectedFile = null;

        convertBtn.disabled = true;

        originalBox.classList.add("d-none");

        originalPreview.removeAttribute("src");

        if (originalURL) {

            URL.revokeObjectURL(originalURL);

            originalURL = null;

        }

        const file = imageInput.files[0];

        if (!file) {
            return;
        }

        const supportedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!supportedTypes.includes(file.type)) {

            converterError.textContent =
                "Please upload a JPG, PNG or WebP image.";

            return;

        }

        if (
            file.size === 0 ||
            file.size > MAX_UPLOAD_BYTES
        ) {

            converterError.textContent =
                "Choose an image between 1 byte " +
                "and 15 MB.";

            return;

        }

        selectedFile = file;

        originalURL = URL.createObjectURL(file);

        originalPreview.src = originalURL;

        originalInfo.textContent =
            file.name + " | " + formatKB(file.size);

        originalBox.classList.remove("d-none");

        convertBtn.disabled = false;

    }
);


// 6. HIDE PREVIOUS PDF WHEN TARGET CHANGES

targetKBInput.addEventListener(
    "input",
    clearPDFResult
);


// 7. LOAD IMAGE

function loadImage(file) {

    return new Promise(function(resolve, reject) {

        const img = new Image();

        const tempURL = URL.createObjectURL(file);

        img.onload = function() {

            URL.revokeObjectURL(tempURL);

            resolve(img);

        };

        img.onerror = function() {

            URL.revokeObjectURL(tempURL);

            reject(
                new Error("Unable to read this image.")
            );

        };

        img.src = tempURL;

    });

}


// 8. RESIZE IMAGE USING CANVAS

function createCanvas(image, maxSide) {

    const originalWidth = image.naturalWidth;

    const originalHeight = image.naturalHeight;

    const scale = Math.min(
        1,
        maxSide / Math.max(
            originalWidth,
            originalHeight
        )
    );

    const width = Math.max(
        1,
        Math.round(originalWidth * scale)
    );

    const height = Math.max(
        1,
        Math.round(originalHeight * scale)
    );

    const canvas =
        document.createElement("canvas");

    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");

    if (!ctx) {

        throw new Error(
            "Canvas API is unavailable."
        );

    }

    // White background for transparent images
    ctx.fillStyle = "#ffffff";

    ctx.fillRect(
        0,
        0,
        width,
        height
    );

    // Improve image resizing
    ctx.imageSmoothingEnabled = true;

    ctx.imageSmoothingQuality = "high";

    // Preserve aspect ratio
    ctx.drawImage(
        image,
        0,
        0,
        width,
        height
    );

    return canvas;

}


// 9. COMPRESS CANVAS INTO JPEG

function canvasToJPEG(canvas, quality) {

    return new Promise(function(resolve, reject) {

        canvas.toBlob(
            function(blob) {

                if (
                    !blob ||
                    blob.type !== "image/jpeg"
                ) {

                    reject(
                        new Error(
                            "JPEG compression failed."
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


// 10. CREATE PDF FROM JPEG

async function createPDF(jpegBlob, aspectRatio) {

    if (
        !window.jspdf ||
        !window.jspdf.jsPDF
    ) {

        throw new Error(
            "PDF library not loaded. " +
            "Check your internet connection."
        );

    }

    const { jsPDF } = window.jspdf;

    // Use landscape for wider images
    const orientation =
        aspectRatio > 1
            ? "landscape"
            : "portrait";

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

    // Leave a small white margin
    const margin = 8;

    const availableWidth =
        pageWidth - 2 * margin;

    const availableHeight =
        pageHeight - 2 * margin;

    // Fit image without stretching
    let imageWidth = availableWidth;

    let imageHeight =
        imageWidth / aspectRatio;

    if (imageHeight > availableHeight) {

        imageHeight = availableHeight;

        imageWidth =
            imageHeight * aspectRatio;

    }

    // Center image on page
    const x =
        (pageWidth - imageWidth) / 2;

    const y =
        (pageHeight - imageHeight) / 2;

    // Read compressed JPEG bytes
    const imageBytes = new Uint8Array(
        await jpegBlob.arrayBuffer()
    );

    doc.addImage(
        imageBytes,
        "JPEG",
        x,
        y,
        imageWidth,
        imageHeight
    );

    // Return complete PDF as Blob
    return doc.output("blob");

}


// 11. TRY DIFFERENT QUALITY LEVELS AND SIZES

async function findSmallPDF(
    image,
    targetBytes,
    currentTask
) {

    // Try high detail first, then smaller sizes
    const sizes = [
        1600,
        1200,
        900,
        650,
        450,
        300
    ];

    const qualities = [
        0.85,
        0.65,
        0.45,
        0.25,
        0.10,
        0.05
    ];

    const aspectRatio =
        image.naturalWidth / image.naturalHeight;

    let smallestPDF = null;

    for (const size of sizes) {

        if (currentTask !== taskVersion) {
            return null;
        }

        const canvas = createCanvas(
            image,
            size
        );

        for (const quality of qualities) {

            if (currentTask !== taskVersion) {
                return null;
            }

            const jpegBlob =
                await canvasToJPEG(
                    canvas,
                    quality
                );

            if (currentTask !== taskVersion) {
                return null;
            }

            const pdfBlob = await createPDF(
                jpegBlob,
                aspectRatio
            );

            // Keep smallest PDF found so far
            if (
                !smallestPDF ||
                pdfBlob.size < smallestPDF.size
            ) {

                smallestPDF = pdfBlob;

            }

            // Stop as soon as target is reached
            if (pdfBlob.size <= targetBytes) {

                return {
                    blob: pdfBlob,
                    achieved: true
                };

            }

        }

        // Release canvas memory
        canvas.width = 0;
        canvas.height = 0;

    }

    // Return best attempt if target not reached
    return {
        blob: smallestPDF,
        achieved: false
    };

}


// 12. MAIN CONVERT FUNCTION

async function convertImageToPDF() {

    if (!selectedFile) {

        converterError.textContent =
            "Please upload an image first.";

        return;

    }

    const rawTarget =
        targetKBInput.value.trim();

    const targetKB = Number(rawTarget);

    if (
        rawTarget === "" ||
        !Number.isInteger(targetKB) ||
        targetKB < 10 ||
        targetKB > 200
    ) {

        converterError.textContent =
            "Enter a target from 10 to 200 KB.";

        return;

    }

    clearPDFResult();

    const currentTask = taskVersion;

    const file = selectedFile;

    convertBtn.disabled = true;

    convertBtn.textContent =
        "Converting...";

    processingStatus.textContent =
        "Compressing image and generating PDF...";

    try {

        const image = await loadImage(file);

        if (currentTask !== taskVersion) {
            return;
        }

        // Check image dimensions
        if (
            image.naturalWidth === 0 ||
            image.naturalHeight === 0 ||
            image.naturalWidth *
            image.naturalHeight > 40000000
        ) {

            throw new Error(
                "Image dimensions are too large."
            );

        }

        const targetBytes = targetKB * 1024;

        // Try to create PDF within target limit
        const result = await findSmallPDF(
            image,
            targetBytes,
            currentTask
        );

        if (
            !result ||
            currentTask !== taskVersion
        ) {
            return;
        }

        const blob = result.blob;

        if (!blob) {

            throw new Error(
                "Unable to generate the PDF."
            );

        }

        // Generate PDF preview/download URL
        pdfURL = URL.createObjectURL(blob);

        pdfPreview.src = pdfURL;

        resultOriginal.textContent =
            formatKB(file.size);

        resultPDFSize.textContent =
            formatKB(blob.size);

        // Check real PDF size
        if (blob.size <= targetBytes) {

            limitStatus.textContent =
                "Within limit";

            limitStatus.className =
                "text-success";

            sizeWarning.textContent =
                "PDF fits within the selected " +
                "size limit. Check its clarity " +
                "before submitting.";

        } else {

            limitStatus.textContent =
                "Limit not achieved";

            limitStatus.className =
                "text-danger";

            sizeWarning.textContent =
                "PDF is larger than the limit. " +
                "The target could not be achieved " +
                "with the tested settings.";

        }

        // Generate download filename
        const originalName =
            file.name.replace(
                /\.[^.]+$/,
                ""
            );

        downloadBtn.href = pdfURL;

        downloadBtn.download =
            originalName + "-compressed.pdf";

        // Show result
        resultBox.classList.remove("d-none");

        processingStatus.textContent = "";

    } catch (error) {

        if (currentTask === taskVersion) {

            converterError.textContent =
                error.message ||
                "PDF conversion failed.";

        }

    } finally {

        convertBtn.disabled = !selectedFile;

        convertBtn.textContent =
            "Convert to PDF";

        if (currentTask === taskVersion) {

            processingStatus.textContent = "";

        }

    }

}


// 13. BUTTON CLICK EVENT

convertBtn.addEventListener(
    "click",
    convertImageToPDF
);


// 14. CLEAN UP TEMPORARY URLS

window.addEventListener(
    "pagehide",
    function() {

        if (originalURL) {

            URL.revokeObjectURL(originalURL);

        }

        if (pdfURL) {

            URL.revokeObjectURL(pdfURL);

        }

    }
);
