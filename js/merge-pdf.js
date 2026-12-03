
/* ==========================================
   TOOLHISABHUB - MERGE PDF TOOL
========================================== */


// 1. SELECT HTML ELEMENTS

const pdfInput =
    document.getElementById("pdfInput");

const filesContainer =
    document.getElementById("filesContainer");

const fileCount =
    document.getElementById("fileCount");

const clearBtn =
    document.getElementById("clearBtn");

const outputName =
    document.getElementById("outputName");

const totalPages =
    document.getElementById("totalPages");

const mergeBtn =
    document.getElementById("mergeBtn");

const mergeStatus =
    document.getElementById("mergeStatus");

const resultBox =
    document.getElementById("resultBox");

const resultFiles =
    document.getElementById("resultFiles");

const resultPages =
    document.getElementById("resultPages");

const resultSize =
    document.getElementById("resultSize");

const pdfPreview =
    document.getElementById("pdfPreview");

const downloadBtn =
    document.getElementById("downloadBtn");

const mergeError =
    document.getElementById("mergeError");


// 2. APP STATE AND LIMITS

let selectedPDFs = [];

let mergedURL = null;

let busy = false;

let operationVersion = 0;

const MAX_FILES = 15;

const MAX_FILE_SIZE = 20 * 1024 * 1024;

const MAX_TOTAL_SIZE = 60 * 1024 * 1024;


// 3. FORMAT FILE SIZE

function formatSize(bytes) {

    if (bytes < 1024 * 1024) {

        return (bytes / 1024).toFixed(2) + " KB";

    }

    return (bytes / (1024 * 1024))
        .toFixed(2) + " MB";

}


// 4. REMOVE OLD MERGED RESULT

function clearResult() {

    operationVersion++;

    resultBox.classList.add("d-none");

    pdfPreview.removeAttribute("src");

    downloadBtn.removeAttribute("href");

    mergeStatus.textContent = "";

    if (mergedURL) {

        URL.revokeObjectURL(mergedURL);

        mergedURL = null;

    }

}


// 5. UPDATE BUTTON STATES

function updateButtons() {

    mergeBtn.disabled =
        busy || selectedPDFs.length < 2;

    clearBtn.disabled =
        busy || selectedPDFs.length === 0;

}


// 6. CREATE ACTION BUTTON

function createButton(text, callback, disabled) {

    const button = document.createElement("button");

    button.type = "button";

    button.className =
        "btn btn-outline-primary btn-sm";

    button.textContent = text;

    button.disabled = busy || disabled;

    button.addEventListener("click", callback);

    return button;

}


// 7. RENDER PDF FILE LIST

function renderFiles() {

    filesContainer.replaceChildren();

    fileCount.textContent =
        selectedPDFs.length + " Files";

    const pages = selectedPDFs.reduce(
        function(total, item) {
            return total + item.pages;
        },
        0
    );

    totalPages.textContent = pages;


    if (selectedPDFs.length === 0) {

        const message = document.createElement("p");

        message.className = "text-muted";

        message.textContent =
            "No PDF files selected.";

        filesContainer.appendChild(message);

        updateButtons();

        return;

    }


    selectedPDFs.forEach(function(item, index) {

        const card = document.createElement("div");

        card.className = "pdf-file-card";


        // PDF icon
        const icon = document.createElement("div");

        icon.className = "pdf-file-icon";

        icon.textContent = "PDF";


        // File details
        const details = document.createElement("div");

        details.className = "pdf-file-details";

        const title = document.createElement("h3");

        title.textContent =
            (index + 1) + ". " + item.file.name;

        const info = document.createElement("p");

        info.textContent =
            item.pages + " pages | " +
            formatSize(item.file.size);


        details.appendChild(title);

        details.appendChild(info);


        // Action buttons
        const actions = document.createElement("div");

        actions.className = "pdf-file-actions";


        const upBtn = createButton(
            "Up",
            function() {
                movePDF(index, index - 1);
            },
            index === 0
        );


        const downBtn = createButton(
            "Down",
            function() {
                movePDF(index, index + 1);
            },
            index === selectedPDFs.length - 1
        );


        const removeBtn = createButton(
            "Remove",
            function() {
                removePDF(index);
            },
            false
        );

        removeBtn.className =
            "btn btn-outline-danger btn-sm";


        actions.appendChild(upBtn);

        actions.appendChild(downBtn);

        actions.appendChild(removeBtn);


        card.appendChild(icon);

        card.appendChild(details);

        card.appendChild(actions);

        filesContainer.appendChild(card);

    });

    updateButtons();

}


// 8. MOVE A PDF UP OR DOWN

function movePDF(fromIndex, toIndex) {

    if (busy) {
        return;
    }

    if (
        toIndex < 0 ||
        toIndex >= selectedPDFs.length
    ) {
        return;
    }

    const [item] = selectedPDFs.splice(
        fromIndex,
        1
    );

    selectedPDFs.splice(toIndex, 0, item);

    clearResult();

    renderFiles();

}


// 9. REMOVE A PDF

function removePDF(index) {

    if (busy) {
        return;
    }

    selectedPDFs.splice(index, 1);

    clearResult();

    renderFiles();

}


// 10. CLEAR ALL PDFS

function clearAllPDFs() {

    if (busy) {
        return;
    }

    selectedPDFs = [];

    pdfInput.value = "";

    mergeError.textContent = "";

    clearResult();

    renderFiles();

}

clearBtn.addEventListener("click", clearAllPDFs);


// 11. CHECK PDF USING PDF-LIB

async function readPDFInfo(file) {

    const bytes = await file.arrayBuffer();

    // Load without changing original file
    const doc = await PDFLib.PDFDocument.load(
        bytes,
        {
            updateMetadata: false
        }
    );

    return doc.getPageCount();

}


// 12. HANDLE PDF FILE UPLOAD

pdfInput.addEventListener(
    "change",
    async function() {

        if (busy) {
            return;
        }

        mergeError.textContent = "";

        const files = Array.from(pdfInput.files);

        pdfInput.value = "";

        if (files.length === 0) {
            return;
        }


        // Validate file count
        if (
            selectedPDFs.length + files.length >
            MAX_FILES
        ) {

            mergeError.textContent =
                "Maximum 15 PDFs allowed.";

            return;

        }


        // Validate file types and sizes
        const invalid = files.find(function(file) {

            const validType =
                file.type === "application/pdf" ||
                file.name.toLowerCase().endsWith(".pdf");

            return (
                !validType ||
                file.size === 0 ||
                file.size > MAX_FILE_SIZE
            );

        });

        if (invalid) {

            mergeError.textContent =
                "Only PDF files up to 20 MB each " +
                "are allowed.";

            return;

        }


        // Total upload size
        const oldBytes = selectedPDFs.reduce(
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

        if (oldBytes + newBytes > MAX_TOTAL_SIZE) {

            mergeError.textContent =
                "Total upload must not exceed 60 MB.";

            return;

        }


        // Check library
        if (!window.PDFLib) {

            mergeError.textContent =
                "PDF library not loaded. " +
                "Check your internet connection.";

            return;

        }


        // Prevent changes while reading
        busy = true;

        pdfInput.disabled = true;

        outputName.disabled = true;

        mergeStatus.textContent =
            "Checking PDF files...";

        updateButtons();

        renderFiles();


        try {

            const added = [];

            // Read PDFs one by one
            for (const file of files) {

                mergeStatus.textContent =
                    "Checking " + file.name;

                const pageCount =
                    await readPDFInfo(file);

                if (pageCount < 1) {

                    throw new Error(
                        "PDF has no pages: " +
                        file.name
                    );

                }

                added.push({
                    file: file,
                    pages: pageCount
                });

            }


            // Add only after all PDFs pass
            selectedPDFs.push(...added);

            clearResult();

        } catch (error) {

            mergeError.textContent =
                "Could not read PDF. " +
                "It may be damaged or encrypted. " +
                error.message;

        } finally {

            busy = false;

            pdfInput.disabled = false;

            outputName.disabled = false;

            mergeStatus.textContent = "";

            renderFiles();

        }

    }
);


// 13. GENERATE MERGED PDF

async function mergePDFs() {

    if (
        busy ||
        selectedPDFs.length < 2
    ) {
        return;
    }

    if (!window.PDFLib) {

        mergeError.textContent =
            "PDF library not loaded.";

        return;

    }

    clearResult();

    mergeError.textContent = "";

    busy = true;

    pdfInput.disabled = true;

    outputName.disabled = true;

    mergeBtn.textContent = "Merging PDFs...";

    renderFiles();


    try {

        const { PDFDocument } = PDFLib;

        // Create a blank PDF
        const mergedDoc =
            await PDFDocument.create();


        // Merge PDFs in selected order
        for (
            let index = 0;
            index < selectedPDFs.length;
            index++
        ) {

            const item = selectedPDFs[index];

            mergeStatus.textContent =
                "Merging PDF " +
                (index + 1) +
                " of " +
                selectedPDFs.length;


            // Read original PDF
            const bytes =
                await item.file.arrayBuffer();

            const sourceDoc =
                await PDFDocument.load(bytes);


            // Find all source page indices
            const pageIndices =
                sourceDoc.getPageIndices();


            // Copy all pages into merged document
            const copiedPages =
                await mergedDoc.copyPages(
                    sourceDoc,
                    pageIndices
                );


            // Add copied pages in order
            copiedPages.forEach(function(page) {

                mergedDoc.addPage(page);

            });

        }


        // Create final PDF bytes
        const mergedBytes =
            await mergedDoc.save();


        // Convert bytes into a Blob
        const blob = new Blob(
            [mergedBytes],
            {
                type: "application/pdf"
            }
        );


        if (blob.size === 0) {

            throw new Error(
                "Generated PDF is empty."
            );

        }


        // Create preview/download URL
        mergedURL = URL.createObjectURL(blob);

        pdfPreview.src = mergedURL;


        // Display result information
        resultFiles.textContent =
            selectedPDFs.length;

        resultPages.textContent =
            mergedDoc.getPageCount();

        resultSize.textContent =
            formatSize(blob.size);


        // Safe PDF filename
        const safeName = outputName.value
            .trim()
            .replace(/[^a-zA-Z0-9_-]/g, "-")
            .slice(0, 80) ||
            "ToolHisabHub-Merged";

        downloadBtn.href = mergedURL;

        downloadBtn.download =
            safeName + ".pdf";


        resultBox.classList.remove("d-none");

        mergeStatus.textContent =
            "PDFs merged successfully!";

    } catch (error) {

        mergeError.textContent =
            "Merge failed: " +
            (
                error.message ||
                "Unable to process PDFs."
            );

        mergeStatus.textContent = "";

    } finally {

        busy = false;

        pdfInput.disabled = false;

        outputName.disabled = false;

        mergeBtn.textContent = "Merge PDFs";

        renderFiles();

    }

}


// 14. MERGE BUTTON CLICK

mergeBtn.addEventListener(
    "click",
    mergePDFs
);


// 15. CLEAR RESULT IF NAME CHANGES

outputName.addEventListener(
    "input",
    function() {

        if (!busy) {
            clearResult();
        }

    }
);


// 16. CLEAN UP ON PAGE EXIT

window.addEventListener(
    "pagehide",
    function() {

        if (mergedURL) {

            URL.revokeObjectURL(mergedURL);

        }

    }
);


// 17. INITIAL DISPLAY

renderFiles();
