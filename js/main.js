
/* =====================================================
   WEBSITE NAME : ToolHisabHub
   WEBSITE URL  : https://toolhisabhub.github.io/
   DEVELOPER    : Rahul Anand

   MAIN JAVASCRIPT
   Features:
   - 32 Online Tools
   - 9 Tool Categories
   - Tool Icons
   - Individual Tool Descriptions
   - Live Search
   - Responsive Bootstrap Cards
   - Automatic Tool Links
===================================================== */


/* =====================================================
   1. ALL 32 TOOLS AND 9 CATEGORIES
===================================================== */

const categories = [

    // 1. PDF TOOLS
    
{
    id: "pdf-tools",
    title: "PDF Tools",
    tools: [

        // EXISTING PDF TOOLS
        "Merge PDF",
        "Split PDF",
        "JPG to PDF",
        "PDF to JPG",
        "PDF Watermark",
        "PDF Page Reorder",
        "Photo & Signature Resizer",
        "Image to PDF Under 200 KB",

        // NEW PDF TOOLS
        "PDF Compressor",
        "PDF to Word",
        "Word to PDF",
        "PDF to Excel",
        "Excel to PDF",
        "PDF Password Remover",
        "PDF Password Protector",
        "PDF Page Numbering"

    ]
},


    // 2. INVOICE AND GST TOOLS
    {
        id: "invoice-tools",
        title: "Invoice & GST Tools",
        tools: [
            "Create Invoice",
            "Visual Invoice Creator",
            "Create Electronic Invoice",
            "PDF Invoice to E-Invoice",
            "XML E-Invoice to PDF",
            "Validate E-Invoice",
            "GST Calculator"
        ]
    },

   
    // 3. SALARY AND CAREER TOOLS
    {
        id: "salary-tools",
        title: "Salary & Career Tools",
        tools: [
            "Salary Calculator",
            "Resignation Settlement Calculator",
            "Job Offer Comparison",
            "Resume / CV Builder"
        ]
    },


    // 4. PROPERTY AND LAND TOOLS
    {
        id: "property-tools",
        title: "Property & Land Tools",
        tools: [
            "Land Area Converter",
            "Property Fraud Check Assistant",
            "Plot Buying Cost Calculator",
            "Home Construction Planner"
        ]
    },

    // 5. RENT AND LOAN TOOLS
    {
        id: "rent-tools",
        title: "Rent & Loan Tools",
        tools: [
            "Rent Increase Calculator",
            "Rent Agreement Planner",
            "Home Loan vs Rent Calculator"
        ]
    },

   
    // 6. IMAGE TOOLS
    {
        id: "image-tools",
        title: "Image Tools",
        tools: [
            "Image Compressor",
            "AI Background Remover",
            "Passport Size Photo Maker",
            "HEIC to JPG",
            "WebP to PNG",
            "AI Image Upscaler",
            "Image Background Changer",
            "Duplicate Image Finder",
            "Bulk Image Renamer"
        ]
    },


    // 7. BUSINESS TOOLS
    {
        id: "business-tools",
        title: "Business Tools",
        tools: [
            "Freelancer Pricing Calculator",
            "Small Shop Profit Calculator"
        ]
    },

    // 8. ELECTRICITY AND SOLAR TOOLS
    {
        id: "electricity-tools",
        title: "Electricity & Solar Tools",
        tools: [
            "Electricity Bill Estimator",
            "Solar Savings Calculator"
        ]
    },

    // 9. DAILY UTILITY TOOLS
    {
        id: "daily-tools",
        title: "Daily Utility Tools",
        tools: [
            "Age Calculator",
            "Hindi Typing Tools"
        ]
    },

      // 10. VIDEO TOOLS
    {
        id: "video-tools",
        title: "Video Tools",
        tools: [
            "Video Compressor",
            "Video Trimmer",
            "Video to MP3",
            "Video to GIF",
            "Video Resizer"
        ]
    },


    // 11. TEXT & AI TOOLS
    {
        id: "text-ai-tools",
        title: "Text & AI Tools",
        tools: [
            "Word Counter",
            "Character Counter",
            "Plagiarism Checker",
            "AI Text Humanizer",
            "Grammar Checker"
        ]
    },


/* ==========================================
   NEW CATEGORIES - 8 TOOLS
========================================== */

// 12. AUDIO TOOLS
{
    id: "audio-tools",
    title: "Audio Tools",
    tools: [
        "Text to Speech",
        "Speech to Text",
        "Audio Noise Remover"
    ]
},

// 13. YOUTUBE TOOLS
{
    id: "youtube-tools",
    title: "YouTube Tools",
    tools: [
        "YouTube Thumbnail Downloader",
        "YouTube Thumbnail Maker"
    ]
},

// 14. DEVELOPER TOOLS
{
    id: "developer-tools",
    title: "Developer Tools",
    tools: [
        "JSON Formatter & Validator",
        "Website Screenshot Generator"
    ]
},

// 15. UTILITY TOOLS
{
    id: "utility-tools",
    title: "Utility Tools",
    tools: [
        "QR Code Generator"
    ]
}



];


/* =====================================================
   2. ALL TOOL PAGE LINKS

   Existing tool URLs have been preserved.
===================================================== */

const toolLinks = {

    // PDF TOOLS
    "Merge PDF":
        "tools/merge-pdf.html",

    "Split PDF":
        "tools/split-pdf.html",

    "JPG to PDF":
        "tools/jpg-to-pdf.html",

    "PDF to JPG":
        "tools/pdf-to-jpg.html",

    "PDF Watermark":
        "tools/pdf-watermark.html",

    "PDF Page Reorder":
        "tools/pdf-page-reorder.html",

    "Photo & Signature Resizer":
        "tools/photo-signature-resizer.html",

    "Image to PDF Under 200 KB":
        "tools/image-to-pdf-200kb.html",


    // INVOICE AND GST
    "Create Invoice":
        "tools/create-invoice.html",

    "Visual Invoice Creator":
        "tools/visual-invoice.html",

    "Create Electronic Invoice":
        "tools/electronic-invoice.html",

    "PDF Invoice to E-Invoice":
        "tools/pdf-invoice-to-einvoice.html",

    "XML E-Invoice to PDF":
        "tools/xml-invoice-to-pdf.html",

    "Validate E-Invoice":
        "tools/validate-einvoice.html",

    "GST Calculator":
        "tools/gst-calculator.html",


    // SALARY AND CAREER
    "Salary Calculator":
        "tools/salary-calculator.html",

    "Resignation Settlement Calculator":
        "tools/resignation-settlement.html",

    "Job Offer Comparison":
        "tools/job-offer.html",


    // PROPERTY AND LAND
    "Land Area Converter":
        "tools/land-converter.html",

    "Property Fraud Check Assistant":
        "tools/property-fraud-check.html",

    "Plot Buying Cost Calculator":
        "tools/plot-buying-cost.html",

    "Home Construction Planner":
        "tools/home-construction.html",


    // RENT AND LOAN
    "Rent Increase Calculator":
        "tools/rent-increase.html",

    "Rent Agreement Planner":
        "tools/rent-agreement.html",

    "Home Loan vs Rent Calculator":
        "tools/home-loan-vs-rent.html",


    // IMAGE TOOLS
    "Image Compressor":
        "tools/image-compressor.html",


    // BUSINESS TOOLS
    "Freelancer Pricing Calculator":
        "tools/freelancer-pricing.html",

    "Small Shop Profit Calculator":
        "tools/shop-profit.html",


    // ELECTRICITY AND SOLAR
    "Electricity Bill Estimator":
        "tools/electricity-bill.html",

    "Solar Savings Calculator":
        "tools/solar-savings.html",


    // DAILY UTILITY
    "Age Calculator":
        "tools/age-calculator.html",

    "Hindi Typing Tools":
        "tools/hindi-typing.html"

};


/* =====================================================
   3. AUTOMATIC ICONS FOR ALL 32 TOOLS
===================================================== */

const toolIcons = {

    // PDF TOOLS
    "Merge PDF": "📎",
    "Split PDF": "✂️",
    "JPG to PDF": "🖼️",
    "PDF to JPG": "📸",
    "PDF Watermark": "💧",
    "PDF Page Reorder": "🔀",
    "Photo & Signature Resizer": "📏",
    "Image to PDF Under 200 KB": "🗜️",


    // INVOICE AND GST
    "Create Invoice": "🧾",
    "Visual Invoice Creator": "🎨",
    "Create Electronic Invoice": "💻",
    "PDF Invoice to E-Invoice": "📑",
    "XML E-Invoice to PDF": "📄",
    "Validate E-Invoice": "✅",
    "GST Calculator": "🧮",


    // SALARY AND CAREER
    "Salary Calculator": "💰",
    "Resignation Settlement Calculator": "📋",
    "Job Offer Comparison": "⚖️",
    "Resume / CV Builder": "📄",



    // PROPERTY AND LAND
    "Land Area Converter": "📐",
    "Property Fraud Check Assistant": "🛡️",
    "Plot Buying Cost Calculator": "🏡",
    "Home Construction Planner": "🏗️",


    // RENT AND LOAN
    "Rent Increase Calculator": "📈",
    "Rent Agreement Planner": "📝",
    "Home Loan vs Rent Calculator": "🏦",


   
    // NEW IMAGE TOOL ICONS
    "AI Background Remover": "🪄",
    "Passport Size Photo Maker": "🪪",
    "HEIC to JPG": "📷",
    "WebP to PNG": "🖼️",
    "AI Image Upscaler": "🔍",
    "Image Background Changer": "🎨",
    "Duplicate Image Finder": "🔎",
    "Bulk Image Renamer": "🗂️",



    // BUSINESS TOOLS
    "Freelancer Pricing Calculator": "💼",
    "Small Shop Profit Calculator": "🏪",


    // ELECTRICITY AND SOLAR
    "Electricity Bill Estimator": "⚡",
    "Solar Savings Calculator": "☀️",


    // DAILY UTILITY
    "Age Calculator": "🎂",
    "Hindi Typing Tools": "🔤",

    // VIDEO COMPRESSOR
    "Video Compressor": "🎞️",
    "Video Trimmer": "✂️",
    "Video to MP3": "🎵",
    "Video to GIF": "🎬",
    "Video Resizer": "📐",


    // NEW PDF TOOL ICONS
    "PDF Compressor": "🗜️",
    "PDF to Word": "📘",
    "Word to PDF": "📕",
    "PDF to Excel": "📊",
    "Excel to PDF": "📑",
    "PDF Password Remover": "🔓",
    "PDF Password Protector": "🔐",
    "PDF Page Numbering": "🔢",

   
    // TEXT & AI TOOL ICONS
    "Word Counter": "📝",
    "Character Counter": "🔠",
    "Plagiarism Checker": "🔎",
    "AI Text Humanizer": "✨",
    "Grammar Checker": "✅",


/* ==========================================
   AUDIO, YOUTUBE, DEVELOPER & UTILITY ICONS
========================================== */

"Text to Speech": "🔊",
"Speech to Text": "🎙️",
"Audio Noise Remover": "🎧",

"YouTube Thumbnail Downloader": "📥",
"YouTube Thumbnail Maker": "🎨",

"JSON Formatter & Validator": "🧑‍💻",
"Website Screenshot Generator": "📸",

"QR Code Generator": "🔳",

};


/* =====================================================
   4. PROFESSIONAL DESCRIPTIONS FOR ALL 32 TOOLS

   These descriptions replace "Open Tool".
   Every tool has its own description.
===================================================== */

const toolDescriptions = {

    // PDF TOOLS
    "Merge PDF":
        "Combine multiple PDF files into one",

    "Split PDF":
        "Extract or separate PDF pages",

    "JPG to PDF":
        "Convert JPG images into PDF files",

    "PDF to JPG":
        "Convert PDF pages into JPG images",

    "PDF Watermark":
        "Add watermarks to PDF documents",

    "PDF Page Reorder":
        "Rearrange PDF pages easily",

    "Photo & Signature Resizer":
        "Resize photos and signatures",

    "Image to PDF Under 200 KB":
        "Create PDF files under 200 KB",


    // INVOICE AND GST TOOLS
    "Create Invoice":
        "Create professional invoices online",

    "Visual Invoice Creator":
        "Design and preview invoices visually",

    "Create Electronic Invoice":
        "Prepare electronic invoice documents",

    "PDF Invoice to E-Invoice":
        "Convert PDF invoices into e-invoices",

    "XML E-Invoice to PDF":
        "Convert e-invoice XML into PDF",

    "Validate E-Invoice":
        "Check e-invoice data and details",

    "GST Calculator":
        "Calculate inclusive and exclusive GST",


    // SALARY AND CAREER TOOLS
    "Salary Calculator":
        "Calculate and review salary details",

    "Resignation Settlement Calculator":
        "Estimate your final salary settlement",

    "Job Offer Comparison":
        "Compare job offers and salary benefits",

    "Resume / CV Builder":
    "Create professional resumes with free PDF download",



    // PROPERTY AND LAND TOOLS
    "Land Area Converter":
        "Convert land area into different units",

    "Property Fraud Check Assistant":
        "Review property buying risk factors",

    "Plot Buying Cost Calculator":
        "Estimate total plot purchase costs",

    "Home Construction Planner":
        "Plan your home construction budget",


    // RENT AND LOAN TOOLS
    "Rent Increase Calculator":
        "Calculate rent increases easily",

    "Rent Agreement Planner":
        "Plan rental agreement details",

    "Home Loan vs Rent Calculator":
        "Compare home loan and rental costs",


    
    // NEW IMAGE TOOL DESCRIPTIONS

    "AI Background Remover":
        "Remove image backgrounds automatically",

    "Passport Size Photo Maker":
        "Create passport-size photos online",

    "HEIC to JPG":
        "Convert HEIC photos into JPG images",

    "WebP to PNG":
        "Convert WebP images into PNG format",

    "AI Image Upscaler":
        "Enhance and upscale image resolution",

    "Image Background Changer":
        "Replace photo backgrounds easily",

    "Duplicate Image Finder":
        "Find similar and duplicate images",

    "Bulk Image Renamer":
        "Rename multiple image files at once",


    // BUSINESS TOOLS
    "Freelancer Pricing Calculator":
        "Estimate your freelance service pricing",

    "Small Shop Profit Calculator":
        "Calculate small business profit",


    // ELECTRICITY AND SOLAR TOOLS
    "Electricity Bill Estimator":
        "Estimate your electricity bill",

    "Solar Savings Calculator":
        "Estimate savings from solar energy",


    // DAILY UTILITY TOOLS
    "Age Calculator":
        "Calculate age from your date of birth",

    "Hindi Typing Tools":
        "Type Hindi text online easily",

     // VIDEO COMPRESSOR
    "Video Compressor": "Reduce video file size online",
    "Video Trimmer": "Trim and cut video clips easily",
    "Video to MP3": "Extract audio from video files",
    "Video to GIF": "Convert video clips into animated GIFs",
    "Video Resizer": "Resize videos for Reels, Shorts and more",


    // NEW PDF TOOL DESCRIPTIONS
    "PDF Compressor":
        "Reduce PDF file size easily",

    "PDF to Word":
        "Convert PDF files into editable Word documents",

    "Word to PDF":
        "Convert Word documents into PDF files",

    "PDF to Excel":
        "Extract PDF tables into Excel spreadsheets",

    "Excel to PDF":
        "Convert Excel spreadsheets into PDF",

    "PDF Password Remover":
        "Unlock PDFs using a known password",

    "PDF Password Protector":
        "Protect PDF files with a password",

    "PDF Page Numbering":
        "Add page numbers to PDF documents",


    // TEXT & AI TOOL DESCRIPTIONS

    "Word Counter":
        "Count words, sentences and paragraphs",

    "Character Counter":
        "Count characters with or without spaces",

    "Plagiarism Checker":
        "Check text for potential similarities",

    "AI Text Humanizer":
        "Improve tone, clarity and readability",

    "Grammar Checker":
        "Find spelling and grammar mistakes",


/* ==========================================
   8 NEW TOOL DESCRIPTIONS
========================================== */

// AUDIO TOOLS
"Text to Speech":
    "Convert written text into spoken audio",

"Speech to Text":
    "Convert spoken words into editable text",

"Audio Noise Remover":
    "Reduce unwanted background noise from audio",

// YOUTUBE TOOLS
"YouTube Thumbnail Downloader":
    "View and save available YouTube thumbnails",

"YouTube Thumbnail Maker":
    "Design professional YouTube thumbnails online",

// DEVELOPER TOOLS
"JSON Formatter & Validator":
    "Format, beautify and validate JSON data",

"Website Screenshot Generator":
    "Capture website screenshots online",

// UTILITY TOOLS
"QR Code Generator":
    "Generate QR codes for links, text and more",

};


/* =====================================================
   5. SELECT HTML ELEMENTS
===================================================== */

const toolsContainer =
    document.getElementById("toolsContainer");

const searchInput =
    document.getElementById("toolSearch");

const noResults =
    document.getElementById("noResults");


/* =====================================================
   6. DISPLAY ALL TOOLS FUNCTION
===================================================== */

function displayTools(searchText = "") {

    // Stop if the tools container does not exist
    if (!toolsContainer) {
        return;
    }

    // Remove previously displayed tool cards
    toolsContainer.innerHTML = "";

    // Count matching tools
    let totalMatches = 0;

    // Prepare search text
    const searchQuery =
        searchText.toLowerCase().trim();


    /* -----------------------------------------
       LOOP THROUGH ALL CATEGORIES
    ----------------------------------------- */

    categories.forEach(function(category) {

      
/* SHOW ONLY WORKING TOOLS */

const filteredTools =
    category.tools.filter(function(tool) {

        // Hide all Coming Soon tools
        const isWorking = Boolean(toolLinks[tool]);

        // Keep existing search functionality
        const matchesSearch = tool
            .toLowerCase()
            .includes(searchQuery);

        return isWorking && matchesSearch;

    });



        // Do not display empty categories
        if (filteredTools.length === 0) {
            return;
        }

        // Update matching tools count
        totalMatches += filteredTools.length;


        /* -----------------------------------------
           CREATE CATEGORY SECTION
        ----------------------------------------- */

        const section =
            document.createElement("section");

        section.className = "tool-category";

        section.id = category.id;


        /* -----------------------------------------
           CREATE CATEGORY HEADING
        ----------------------------------------- */

        const heading =
            document.createElement("h3");

        heading.className = "category-title";

        heading.textContent = category.title;

        section.appendChild(heading);


        /* -----------------------------------------
           CREATE BOOTSTRAP ROW
        ----------------------------------------- */

        const row =
            document.createElement("div");

        row.className = "row g-4";


        /* -----------------------------------------
           LOOP THROUGH MATCHING TOOLS
        ----------------------------------------- */

        filteredTools.forEach(function(tool) {


            /* -----------------------------------------
               CREATE RESPONSIVE COLUMN
            ----------------------------------------- */

            const col =
                document.createElement("div");

            col.className =
                "col-6 col-md-4 col-lg-3";


            /* -----------------------------------------
               CREATE TOOL CARD
            ----------------------------------------- */

            const card =
                document.createElement("a");

            card.className = "tool-card";


            /* -----------------------------------------
               ADD TOOL URL
            ----------------------------------------- */

            if (toolLinks[tool]) {

                card.href = toolLinks[tool];

            } else {

                card.removeAttribute("href");

                card.setAttribute(
                    "aria-disabled",
                    "true"
                );

                card.classList.add(
                    "coming-soon"
                );

            }


            /* -----------------------------------------
               CREATE TOOL ICON
            ----------------------------------------- */

            const icon =
                document.createElement("div");

            icon.className = "tool-icon";

            // Display icon matching the tool name
            icon.textContent =
                toolIcons[tool] || "🛠️";

            icon.setAttribute(
                "aria-hidden",
                "true"
            );


            /* -----------------------------------------
               CREATE TOOL TITLE
            ----------------------------------------- */

            const title =
                document.createElement("h4");

            title.textContent = tool;


            /* -----------------------------------------
               CREATE TOOL DESCRIPTION
            ----------------------------------------- */

            const description =
                document.createElement("p");

            if (toolLinks[tool]) {

                // Display a unique description
                // instead of the old "Open Tool" text

                description.textContent =
                    toolDescriptions[tool] ||
                    "Use this free online tool";

            } else {

                description.textContent =
                    "Coming Soon";

            }


            /* -----------------------------------------
               ADD ICON, TITLE AND DESCRIPTION
            ----------------------------------------- */

            card.appendChild(icon);

            card.appendChild(title);

            card.appendChild(description);


            /* -----------------------------------------
               ADD CARD TO COLUMN
            ----------------------------------------- */

            col.appendChild(card);


            /* -----------------------------------------
               ADD COLUMN TO ROW
            ----------------------------------------- */

            row.appendChild(col);

        });


        /* -----------------------------------------
           ADD ROW TO CATEGORY SECTION
        ----------------------------------------- */

        section.appendChild(row);


        /* -----------------------------------------
           ADD CATEGORY TO HOMEPAGE
        ----------------------------------------- */

        toolsContainer.appendChild(section);

    });


    /* -----------------------------------------
       SHOW OR HIDE NO RESULTS MESSAGE
    ----------------------------------------- */

    if (noResults) {

        noResults.classList.toggle(
            "d-none",
            totalMatches > 0
        );

    }

}


/* =====================================================
   7. LIVE SEARCH FUNCTIONALITY
===================================================== */

// Use static cards when they match the published tool data.
// If a future tool receives a link, rebuild once from the original data.
function initializeToolDirectory() {
    if (!toolsContainer) return;
    const expected = categories.flatMap(category => category.tools
        .filter(tool => Boolean(toolLinks[tool]))
        .map(tool => [category.id, tool, toolLinks[tool],
            toolIcons[tool] || "🛠️",
            toolDescriptions[tool] || "Use this free online tool"]));
    const existing = Array.from(toolsContainer.querySelectorAll(".tool-card"));
    const matches = existing.length === expected.length && existing.every((card, i) => {
        const [category, title, url, icon, description] = expected[i];
        return card.closest(".tool-category")?.id === category &&
            card.querySelector("h4")?.textContent.trim() === title &&
            card.getAttribute("href") === url &&
            card.querySelector(".tool-icon")?.textContent.trim() === icon &&
            card.querySelector("p")?.textContent.trim() === description;
    });
    if (!matches) displayTools();

    const sections = Array.from(toolsContainer.querySelectorAll(".tool-category"))
        .map(section => ({ section, cards: Array.from(section.querySelectorAll(".tool-card"))
            .map(card => ({ column: card.parentElement,
                title: card.querySelector("h4").textContent.toLowerCase() })) }));

    function filterTools() {
        const query = (searchInput?.value || "").trim().toLowerCase();
        let totalMatches = 0;
        sections.forEach(({section, cards}) => {
            let count = 0;
            cards.forEach(({column, title}) => {
                const visible = title.includes(query);
                column.classList.toggle("d-none", !visible);
                if (visible) count++;
            });
            section.classList.toggle("d-none", count === 0);
            totalMatches += count;
        });
        if (noResults) noResults.classList.toggle("d-none", totalMatches > 0);
    }
    if (searchInput) searchInput.addEventListener("input", filterTools);
    filterTools();
}
initializeToolDirectory();
