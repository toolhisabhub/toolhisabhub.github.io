
/* ==========================================
   TOOLHISABHUB - MAIN JAVASCRIPT
   32 Tools + Categories + Search + Icons
========================================== */


/* ==========================================
   1. ALL TOOLS DATA
========================================== */

const categories = [

    // 1. PDF TOOLS
    {
        id: "pdf-tools",
        title: "PDF Tools",
        tools: [
            "Merge PDF",
            "Split PDF",
            "JPG to PDF",
            "PDF to JPG",
            "PDF Watermark",
            "PDF Page Reorder",
            "Photo & Signature Resizer",
            "Image to PDF Under 200 KB"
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
            "Job Offer Comparison"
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
            "Image Compressor"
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
    }

];


/* ==========================================
   2. TOOL PAGE LINKS
========================================== */

const toolLinks = {

    "Age Calculator":
        "tools/age-calculator.html",

    "GST Calculator":
        "tools/gst-calculator.html",

    "Salary Calculator":
        "tools/salary-calculator.html",

    "Land Area Converter":
        "tools/land-converter.html",

    "Rent Increase Calculator":
        "tools/rent-increase.html",

    "Image Compressor":
        "tools/image-compressor.html",

    "Electricity Bill Estimator":
        "tools/electricity-bill.html",

    "Solar Savings Calculator":
        "tools/solar-savings.html",

    "Freelancer Pricing Calculator":
        "tools/freelancer-pricing.html",

    "Small Shop Profit Calculator":
        "tools/shop-profit.html",

    "Plot Buying Cost Calculator":
        "tools/plot-buying-cost.html",

    "Home Construction Planner":
        "tools/home-construction.html",

    "Home Loan vs Rent Calculator":
        "tools/home-loan-vs-rent.html",

    "Rent Agreement Planner":
        "tools/rent-agreement.html",

    "Resignation Settlement Calculator":
        "tools/resignation-settlement.html",

    "Job Offer Comparison":
        "tools/job-offer.html",

    "Photo & Signature Resizer":
        "tools/photo-signature-resizer.html",

    "Image to PDF Under 200 KB":
        "tools/image-to-pdf-200kb.html",

    "JPG to PDF":
        "tools/jpg-to-pdf.html",

    "PDF to JPG":
        "tools/pdf-to-jpg.html",

    "Merge PDF":
        "tools/merge-pdf.html",

    "Split PDF":
        "tools/split-pdf.html",

    "PDF Watermark":
        "tools/pdf-watermark.html",

    "PDF Page Reorder":
        "tools/pdf-page-reorder.html",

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

    "Property Fraud Check Assistant":
        "tools/property-fraud-check.html",

    "Hindi Typing Tools":
        "tools/hindi-typing.html"

};


/* ==========================================
   3. AUTOMATIC ICONS FOR ALL 32 TOOLS
========================================== */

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


    // PROPERTY AND LAND

    "Land Area Converter": "📐",
    "Property Fraud Check Assistant": "🛡️",
    "Plot Buying Cost Calculator": "🏡",
    "Home Construction Planner": "🏗️",


    // RENT AND LOAN

    "Rent Increase Calculator": "📈",
    "Rent Agreement Planner": "📝",
    "Home Loan vs Rent Calculator": "🏦",


    // IMAGE TOOLS

    "Image Compressor": "🗜️",


    // BUSINESS TOOLS

    "Freelancer Pricing Calculator": "💼",
    "Small Shop Profit Calculator": "🏪",


    // ELECTRICITY AND SOLAR

    "Electricity Bill Estimator": "⚡",
    "Solar Savings Calculator": "☀️",


    // DAILY UTILITY

    "Age Calculator": "🎂",
    "Hindi Typing Tools": "🔤"

};


/* ==========================================
   4. SELECT HTML ELEMENTS
========================================== */

const toolsContainer =
    document.getElementById("toolsContainer");

const searchInput =
    document.getElementById("toolSearch");

const noResults =
    document.getElementById("noResults");


/* ==========================================
   5. DISPLAY TOOLS FUNCTION
========================================== */

function displayTools(searchText = "") {

    // Stop if container is missing
    if (!toolsContainer) {
        return;
    }

    // Clear previous tools
    toolsContainer.innerHTML = "";

    // Count matching tools
    let totalMatches = 0;

    // Convert search text to lowercase
    const searchQuery =
        searchText.toLowerCase().trim();


    /* LOOP THROUGH CATEGORIES */

    categories.forEach(function(category) {

        // Filter matching tools
        const filteredTools =
            category.tools.filter(function(tool) {

                return tool
                    .toLowerCase()
                    .includes(searchQuery);

            });


        // Skip empty category
        if (filteredTools.length === 0) {
            return;
        }

        totalMatches += filteredTools.length;


        /* CREATE CATEGORY SECTION */

        const section =
            document.createElement("section");

        section.className = "tool-category";

        section.id = category.id;


        /* CREATE CATEGORY HEADING */

        const heading =
            document.createElement("h3");

        heading.className = "category-title";

        heading.textContent = category.title;

        section.appendChild(heading);


        /* CREATE BOOTSTRAP ROW */

        const row =
            document.createElement("div");

        row.className = "row g-4";


        /* LOOP THROUGH EACH TOOL */

        filteredTools.forEach(function(tool) {

            /* CREATE COLUMN */

            const col =
                document.createElement("div");

            col.className =
                "col-6 col-md-4 col-lg-3";


            /* CREATE TOOL CARD */

            const card =
                document.createElement("a");

            card.className = "tool-card";


            /* ADD TOOL LINK */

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


            /* CREATE TOOL ICON */

            const icon =
                document.createElement("div");

            icon.className = "tool-icon";

            // Automatically choose icon by tool name
            icon.textContent =
                toolIcons[tool] || "🛠️";

            icon.setAttribute(
                "aria-hidden",
                "true"
            );


            /* CREATE TOOL NAME */

            const title =
                document.createElement("h4");

            title.textContent = tool;


            /* CREATE DESCRIPTION */

            const description =
                document.createElement("p");

            if (toolLinks[tool]) {

                description.textContent =
                    "Open Tool";

            } else {

                description.textContent =
                    "Coming Soon";

            }


            /* ADD CONTENT TO CARD */

            card.appendChild(icon);

            card.appendChild(title);

            card.appendChild(description);


            /* ADD CARD TO COLUMN */

            col.appendChild(card);


            /* ADD COLUMN TO ROW */

            row.appendChild(col);

        });


        /* ADD ROW TO SECTION */

        section.appendChild(row);


        /* ADD SECTION TO HOMEPAGE */

        toolsContainer.appendChild(section);

    });


    /* SHOW OR HIDE NO RESULTS */

    if (noResults) {

        noResults.classList.toggle(
            "d-none",
            totalMatches > 0
        );

    }

}


/* ==========================================
   6. SEARCH FUNCTIONALITY
========================================== */

if (searchInput) {

    searchInput.addEventListener(
        "input",
        function() {

            const searchText =
                searchInput.value;

            displayTools(searchText);

        }
    );

}


/* ==========================================
   7. INITIAL PAGE LOAD
========================================== */

displayTools();
