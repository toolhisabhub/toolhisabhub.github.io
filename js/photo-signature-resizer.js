
/* ==========================================
   TOOLHISABHUB - PHOTO & SIGNATURE RESIZER
========================================== */


// 1. SELECT HTML ELEMENTS

const imageInput =
    document.getElementById("imageInput");

const imagePreset =
    document.getElementById("imagePreset");

const widthInput =
    document.getElementById("imageWidth");

const heightInput =
    document.getElementById("imageHeight");

const targetKBInput =
    document.getElementById("targetKB");

const resizeBtn =
    document.getElementById("resizeBtn");

const originalBox =
    document.getElementById("originalBox");

const originalPreview =
    document.getElementById("originalPreview");

const originalInfo =
    document.getElementById("originalInfo");

const resultBox =
    document.getElementById("resultBox");

const resizedPreview =
    document.getElementById("resizedPreview");

const resultDimensions =
    document.getElementById("resultDimensions");

const resultOriginal =
    document.getElementById("resultOriginal");

const resultSize =
    document.getElementById("resultSize");

const targetStatus =
    document.getElementById("targetStatus");

const sizeWarning =
    document.getElementById("sizeWarning");

const downloadBtn =
    document.getElementById("downloadBtn");

const resizerError =
    document.getElementById("resizerError");


// 2. VARIABLES

let selectedFile = null;

let originalURL = null;

let outputURL = null;

// Used to prevent old results appearing
// after the user changes an input.
let taskVersion = 0;

const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;


// 3. FORMAT FILE SIZE

function formatKB(bytes) {

    return (bytes / 1024).toFixed(2) + " KB";

}


// 4. CLEAR OLD OUTPUT

function clearOutput() {

    taskVersion++;

    resultBox.classList.add("d-none");

    downloadBtn.removeAttribute("href");

    resizedPreview.removeAttribute("src");

    if (outputURL) {

        URL.revokeObjectURL(outputURL);

        outputURL = null;

    }

    resizerError.textContent = "";

}


// 5. APPLY SAMPLE PRESETS

function applyPreset() {

    if (imagePreset.value === "photo") {

        widthInput.value = 200;
        heightInput.value = 230;
        targetKBInput.value = 50;

    } else if (imagePreset.value === "signature") {

        widthInput.value = 300;
        heightInput.value = 100;
        targetKBInput.value = 30;

    }

    clearOutput();

}

imagePreset.addEventListener(
    "change",
    applyPreset
);


// 6. CLEAR OUTPUT IF SETTINGS CHANGE

[
    widthInput,
    heightInput,
    targetKBInput
].forEach(function(input) {

    input.addEventListener("input", function() {

        imagePreset.value = "custom";

        clearOutput();

    });

});


// 7. HANDLE IMAGE UPLOAD

imageInput.addEventListener(
    "change",
    function() {

        clearOutput();

        selectedFile = null;

        resizeBtn.disabled = true;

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

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {

            resizerError.textContent =
                "Please upload a JPG, PNG or WebP.";

            return;

        }

        if (
            file.size === 0 ||
            file.size > MAX_UPLOAD_BYTES
        ) {

            resizerError.textContent =
                "Choose an image between 1 byte " +
                "and 15 MB.";

            return;

        }

        selectedFile = file;

        originalURL = URL.createObjectURL(file);

        originalPreview.src = originalURL;

        originalInfo.textContent =
            "Original File: " + file.name +
            " | Size: " + formatKB(file.size);

        originalBox.classList.remove("d-none");

        resizeBtn.disabled = false;

    }
);


// 8. LOAD IMAGE

function loadImage(file) {

    return new Promise(function(resolve, reject) {

        const image = new Image();

        const tempURL =
            URL.createObjectURL(file);

        image.onload = function() {

            URL.revokeObjectURL(tempURL);

            resolve(image);

        };

        image.onerror = function() {

            URL.revokeObjectURL(tempURL);

            reject(
                new Error("Unable to read this image.")
            );

        };

        image.src = tempURL;

    });

}


// 9. CREATE JPEG BLOB FROM CANVAS

function canvasToJPEG(canvas, quality) {

    return new Promise(function(resolve, reject) {

        canvas.toBlob(
            function(blob) {

                if (!blob || blob.type !== "image/jpeg") {

                    reject(
                        new Error(
                            "JPEG output is not supported."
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


// 10. RESIZE IMAGE WITH WHITE BACKGROUND

function createResizedCanvas(image, width, height) {

    const canvas =
        document.createElement("canvas");

    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");

    if (!ctx) {

        throw new Error("Canvas is unavailable.");

    }

    // White background
    ctx.fillStyle = "#ffffff";

    ctx.fillRect(0, 0, width, height);


    // Preserve image's aspect ratio
    const scale = Math.min(
        width / image.naturalWidth,
        height / image.naturalHeight
    );

    const drawWidth =
        image.naturalWidth * scale;

    const drawHeight =
        image.naturalHeight * scale;

    // Center image inside requested dimensions
    const x = (width - drawWidth) / 2;

    const y = (height - drawHeight) / 2;

    ctx.imageSmoothingEnabled = true;

    ctx.imageSmoothingQuality = "high";

    ctx.drawImage(
        image,
        x,
        y,
        drawWidth,
        drawHeight
    );

    return canvas;

}


// 11. FIND JPEG QUALITY NEAR TARGET KB

async function compressToTarget(canvas, targetBytes) {

    // Start with lowest supported quality we try.
    const minimumQuality = 0.05;

    const smallestBlob =
        await canvasToJPEG(
            canvas,
            minimumQuality
        );

    // If even minimum quality exceeds target,
    // return the smallest tested output.
    if (smallestBlob.size > targetBytes) {

        return {
            blob: smallestBlob,
            achieved: false
        };

    }

    let bestBlob = smallestBlob;

    let low = minimumQuality;

    let high = 0.95;

    // Binary search for a higher quality
    // that still fits the target.
    for (let i = 0; i < 12; i++) {

        const quality = (low + high) / 2;

        const blob = await canvasToJPEG(
            canvas,
            quality
        );

        if (blob.size <= targetBytes) {

            bestBlob = blob;

            low = quality;

        } else {

            high = quality;

        }

    }

    return {
        blob: bestBlob,
        achieved: true
    };

}


// 12. MAIN RESIZE FUNCTION

async function resizeImage() {

    if (!selectedFile) {

        resizerError.textContent =
            "Please upload an image first.";

        return;

    }

    const width = Number(widthInput.value);

    const height = Number(heightInput.value);

    const targetKB = Number(targetKBInput.value);

    // Validate dimensions and target size
    if (
        widthInput.value.trim() === "" ||
        heightInput.value.trim() === "" ||
        targetKBInput.value.trim() === "" ||
        !Number.isInteger(width) ||
        !Number.isInteger(height) ||
        !Number.isInteger(targetKB) ||
        width < 1 ||
        width > 4000 ||
        height < 1 ||
        height > 4000 ||
        targetKB < 1 ||
        targetKB > 2000
    ) {

        resizerError.textContent =
            "Enter width and height from " +
            "1 to 4000 px, and target " +
            "size from 1 to 2000 KB.";

        return;

    }

    clearOutput();

    const currentTask = taskVersion;

    const file = selectedFile;

    resizerError.textContent = "";

    resizeBtn.disabled = true;

    resizeBtn.textContent = "Processing Image...";

    try {

        const image = await loadImage(file);

        if (currentTask !== taskVersion) {
            return;
        }

        // Prepare exact output dimensions
        const canvas = createResizedCanvas(
            image,
            width,
            height
        );

        // 1 KB = 1024 bytes
        const targetBytes = targetKB * 1024;

        // Try to fit output under target
        const compression = await compressToTarget(
            canvas,
            targetBytes
        );

        if (currentTask !== taskVersion) {
            return;
        }

        const blob = compression.blob;

        // Generate temporary download URL
        outputURL = URL.createObjectURL(blob);

        resizedPreview.src = outputURL;

        resultDimensions.textContent =
            width + " x " + height + " px";

        resultOriginal.textContent =
            formatKB(file.size);

        resultSize.textContent =
            formatKB(blob.size);

        // Verify actual output size
        if (blob.size <= targetBytes) {

            targetStatus.textContent =
                "Within target";

            targetStatus.className =
                "text-success";

            sizeWarning.textContent =
                "Output is within the selected " +
                "maximum KB limit.";

        } else {

            targetStatus.textContent =
                "Target not achieved";

            targetStatus.className =
                "text-danger";

            sizeWarning.textContent =
                "At these dimensions, the tool " +
                "could not reach your target KB. " +
                "Try smaller dimensions or a " +
                "higher KB limit if your form allows.";

        }


        // Download filename
        const baseName =
            file.name.replace(/\.[^.]+$/, "");

        downloadBtn.href = outputURL;

        downloadBtn.download =
            baseName + "-resized.jpg";

        resultBox.classList.remove("d-none");

    } catch (error) {

        if (currentTask === taskVersion) {

            resizerError.textContent =
                error.message ||
                "Image processing failed.";

        }

    } finally {

        resizeBtn.disabled = !selectedFile;

        resizeBtn.textContent =
            "Resize & Compress Image";

    }

}


// 13. BUTTON CLICK

resizeBtn.addEventListener(
    "click",
    resizeImage
);


// 14. RELEASE TEMPORARY URLS

window.addEventListener(
    "pagehide",
    function() {

        if (originalURL) {
            URL.revokeObjectURL(originalURL);
        }

        if (outputURL) {
            URL.revokeObjectURL(outputURL);
        }

    }
);
