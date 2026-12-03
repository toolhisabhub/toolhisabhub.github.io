
/* ==========================================
   TOOLHISABHUB - IMAGE COMPRESSOR
========================================== */


// 1. SELECT HTML ELEMENTS

const imageInput =
    document.getElementById("imageInput");

const qualityRange =
    document.getElementById("qualityRange");

const qualityValue =
    document.getElementById("qualityValue");

const outputFormat =
    document.getElementById("outputFormat");

const maxWidthInput =
    document.getElementById("maxWidth");

const compressBtn =
    document.getElementById("compressBtn");

const previewBox =
    document.getElementById("previewBox");

const imagePreview =
    document.getElementById("imagePreview");

const originalSize =
    document.getElementById("originalSize");

const resultBox =
    document.getElementById("resultBox");

const compressedPreview =
    document.getElementById("compressedPreview");

const beforeSize =
    document.getElementById("beforeSize");

const afterSize =
    document.getElementById("afterSize");

const savings =
    document.getElementById("savings");

const downloadBtn =
    document.getElementById("downloadBtn");

const compressError =
    document.getElementById("compressError");


// 2. STORE FILE AND TEMPORARY URLS

let selectedFile = null;

let originalURL = null;

let compressedURL = null;

const MAX_FILE_SIZE = 15 * 1024 * 1024;


// 3. FORMAT FILE SIZE

function formatSize(bytes) {

    if (bytes < 1024) {

        return bytes + " Bytes";

    }

    if (bytes < 1024 * 1024) {

        return (bytes / 1024).toFixed(2) + " KB";

    }

    return (bytes / (1024 * 1024))
        .toFixed(2) + " MB";

}


// 4. CLEAR OLD COMPRESSION RESULT

function clearResult() {

    resultBox.classList.add("d-none");

    downloadBtn.removeAttribute("href");

    compressedPreview.removeAttribute("src");

    if (compressedURL) {

        URL.revokeObjectURL(compressedURL);

        compressedURL = null;

    }

}


// 5. UPDATE IMAGE QUALITY LABEL

qualityRange.addEventListener("input", function() {

    qualityValue.textContent =
        qualityRange.value + "%";

    clearResult();

});


// 6. RESET RESULTS IF SETTINGS CHANGE

outputFormat.addEventListener("change", clearResult);

maxWidthInput.addEventListener("input", clearResult);


// 7. HANDLE IMAGE UPLOAD

imageInput.addEventListener("change", function() {

    // Clear earlier results
    clearResult();

    compressError.textContent = "";

    selectedFile = null;

    compressBtn.disabled = true;

    previewBox.classList.add("d-none");

    imagePreview.removeAttribute("src");

    // Release previous image URL
    if (originalURL) {

        URL.revokeObjectURL(originalURL);

        originalURL = null;

    }

    // Read selected file
    const file = imageInput.files[0];

    if (!file) {
        return;
    }

    // Supported image formats
    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {

        compressError.textContent =
            "Please select a JPG, PNG or WebP image.";

        return;

    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {

        compressError.textContent =
            "Please select an image under 15 MB.";

        return;

    }

    selectedFile = file;

    originalURL = URL.createObjectURL(file);

    // Display original preview
    imagePreview.src = originalURL;

    originalSize.textContent =
        "Original Size: " + formatSize(file.size);

    previewBox.classList.remove("d-none");

    compressBtn.disabled = false;

});


// 8. LOAD IMAGE INTO MEMORY

function loadImage(file) {

    return new Promise(function(resolve, reject) {

        const image = new Image();

        const imageURL = URL.createObjectURL(file);

        image.onload = function() {

            URL.revokeObjectURL(imageURL);

            resolve(image);

        };

        image.onerror = function() {

            URL.revokeObjectURL(imageURL);

            reject(new Error("Could not read the image."));

        };

        image.src = imageURL;

    });

}


// 9. CONVERT CANVAS TO IMAGE FILE

function canvasToBlob(canvas, type, quality) {

    return new Promise(function(resolve, reject) {

        canvas.toBlob(function(blob) {

            if (!blob) {

                reject(new Error("Compression failed."));

                return;

            }

            // Check whether browser used requested format
            if (blob.type !== type) {

                reject(new Error(
                    "This browser does not support " +
                    "the selected output format."
                ));

                return;

            }

            resolve(blob);

        }, type, quality);

    });

}


// 10. COMPRESS IMAGE

async function compressImage() {

    if (!selectedFile) {

        compressError.textContent =
            "Please upload an image first.";

        return;

    }

    const rawWidth = maxWidthInput.value.trim();

    const maxWidth = Number(rawWidth);

    if (
        rawWidth === "" ||
        !Number.isInteger(maxWidth) ||
        maxWidth < 1 ||
        maxWidth > 8192
    ) {

        compressError.textContent =
            "Enter a maximum width from 1 to 8192.";

        return;

    }

    clearResult();

    compressError.textContent = "";

    compressBtn.disabled = true;

    compressBtn.textContent = "Compressing...";

    try {

        // Read selected image
        const image = await loadImage(selectedFile);

        // Original image dimensions
        const originalWidth = image.naturalWidth;
        const originalHeight = image.naturalHeight;

        // Only reduce dimensions, never enlarge
        const scale = Math.min(
            1,
            maxWidth / originalWidth
        );

        const width = Math.max(
            1,
            Math.round(originalWidth * scale)
        );

        const height = Math.max(
            1,
            Math.round(originalHeight * scale)
        );

        // Browser memory safety check
        if (width * height > 16000000) {

            throw new Error(
                "Image dimensions are too large. " +
                "Try a smaller maximum width."
            );

        }

        // Create temporary canvas
        const canvas =
            document.createElement("canvas");

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");

        if (!ctx) {

            throw new Error("Canvas is unavailable.");

        }

        // White background for transparent PNG/WebP
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);

        // Draw resized image
        ctx.drawImage(image, 0, 0, width, height);

        // Compression settings
        const type = outputFormat.value;

        const quality =
            Number(qualityRange.value) / 100;

        // Convert canvas to compressed image
        const blob = await canvasToBlob(
            canvas,
            type,
            quality
        );

        // Create download URL
        compressedURL = URL.createObjectURL(blob);

        // Display compressed preview
        compressedPreview.src = compressedURL;

        // Display sizes
        beforeSize.textContent =
            formatSize(selectedFile.size);

        afterSize.textContent =
            formatSize(blob.size);

        // Percentage saved
        const savedPercent =
            ((selectedFile.size - blob.size) /
             selectedFile.size) * 100;

        if (savedPercent >= 0) {

            savings.textContent =
                savedPercent.toFixed(1) +
                "% smaller";

        } else {

            savings.textContent =
                Math.abs(savedPercent).toFixed(1) +
                "% larger";

        }

        // Choose download extension
        const extension =
            type === "image/webp" ? "webp" : "jpg";

        // Generate download filename
        const originalName =
            selectedFile.name.replace(
                /\.[^.]+$/,
                ""
            );

        downloadBtn.href = compressedURL;

        downloadBtn.download =
            originalName + "-compressed." + extension;

        // Show result
        resultBox.classList.remove("d-none");

    } catch (error) {

        compressError.textContent =
            error.message ||
            "Could not compress this image.";

    } finally {

        compressBtn.disabled = false;

        compressBtn.textContent = "Compress Image";

    }

}


// 11. COMPRESS BUTTON EVENT

compressBtn.addEventListener(
    "click",
    compressImage
);


// 12. CLEAN UP TEMPORARY URLS

window.addEventListener("pagehide", function() {

    if (originalURL) {

        URL.revokeObjectURL(originalURL);

    }

    if (compressedURL) {

        URL.revokeObjectURL(compressedURL);

    }

});
