
/* ==========================================
   TOOLHISABHUB - FREELANCER PRICING
========================================== */


// 1. SELECT HTML ELEMENTS

const pricingForm =
    document.getElementById("pricingForm");

const projectHoursInput =
    document.getElementById("projectHours");

const hourlyRateInput =
    document.getElementById("hourlyRate");

const extraExpensesInput =
    document.getElementById("extraExpenses");

const profitMarginInput =
    document.getElementById("profitMargin");

const pricingResult =
    document.getElementById("pricingResult");

const pricingError =
    document.getElementById("pricingError");

const copyQuotationBtn =
    document.getElementById("copyQuotationBtn");

const copyMessage =
    document.getElementById("copyMessage");


// 2. STORE CURRENT QUOTATION

let latestQuotation = null;


// 3. FORMAT CURRENCY

function formatCurrency(amount) {

    return amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

}


// 4. CALCULATE PROJECT PRICE

function calculatePricing(
    hours,
    rate,
    expenses,
    margin
) {

    // Cost of working hours
    const labourCost = hours * rate;

    // Total project cost
    const totalCost = labourCost + expenses;

    // Margin-based selling price
    const quotation =
        totalCost / (1 - margin / 100);

    // Profit amount
    const profitAmount =
        quotation - totalCost;

    return {
        labourCost,
        expenses,
        totalCost,
        profitAmount,
        quotation
    };

}


// 5. HIDE OLD RESULT WHEN INPUT CHANGES

function clearPricingResult() {

    pricingResult.classList.add("d-none");

    pricingError.textContent = "";

    copyMessage.textContent = "";

    latestQuotation = null;

}

[
    projectHoursInput,
    hourlyRateInput,
    extraExpensesInput,
    profitMarginInput
].forEach(function(input) {

    input.addEventListener(
        "input",
        clearPricingResult
    );

});


// 6. FORM SUBMIT EVENT

pricingForm.addEventListener(
    "submit",
    function(event) {

        // Stop page refresh
        event.preventDefault();

        clearPricingResult();


        // Read raw input values
        const rawHours =
            projectHoursInput.value.trim();

        const rawRate =
            hourlyRateInput.value.trim();

        const rawExpenses =
            extraExpensesInput.value.trim();

        const rawMargin =
            profitMarginInput.value.trim();


        // Convert strings into numbers
        const hours = Number(rawHours);

        const rate = Number(rawRate);

        const expenses = Number(rawExpenses);

        const margin = Number(rawMargin);


        // Validate inputs
        if (
            rawHours === "" ||
            rawRate === "" ||
            rawExpenses === "" ||
            rawMargin === "" ||
            !Number.isFinite(hours) ||
            !Number.isFinite(rate) ||
            !Number.isFinite(expenses) ||
            !Number.isFinite(margin) ||
            hours <= 0 ||
            rate < 0 ||
            expenses < 0 ||
            margin < 0 ||
            margin >= 100
        ) {

            pricingError.textContent =
                "Enter valid values. Hours must be " +
                "positive, amounts non-negative and " +
                "profit margin between 0% and 100% " +
                "(excluding 100%).";

            return;

        }


        // Calculate values
        const result = calculatePricing(
            hours,
            rate,
            expenses,
            margin
        );


        // Check calculation output
        if (
            !Number.isFinite(result.quotation) ||
            result.quotation < 0
        ) {

            pricingError.textContent =
                "Calculation failed. Please check " +
                "the entered amounts.";

            return;

        }


        // Update HTML results
        document.getElementById(
            "labourCost"
        ).textContent =
            formatCurrency(result.labourCost);

        document.getElementById(
            "resultExpenses"
        ).textContent =
            formatCurrency(result.expenses);

        document.getElementById(
            "totalCost"
        ).textContent =
            formatCurrency(result.totalCost);

        document.getElementById(
            "profitAmount"
        ).textContent =
            formatCurrency(result.profitAmount);

        document.getElementById(
            "quotation"
        ).textContent =
            formatCurrency(result.quotation);


        // Save quotation for Copy button
        latestQuotation = result;


        // Show result
        pricingResult.classList.remove("d-none");

    }
);


// 7. COPY QUOTATION FUNCTION

copyQuotationBtn.addEventListener(
    "click",
    async function() {

        if (!latestQuotation) {
            return;
        }

        const quotationText =
            "ToolHisabHub - Project Quotation\n" +
            "Labour Cost: " +
            formatCurrency(latestQuotation.labourCost) +
            "\nExtra Expenses: " +
            formatCurrency(latestQuotation.expenses) +
            "\nTotal Cost: " +
            formatCurrency(latestQuotation.totalCost) +
            "\nProfit Amount: " +
            formatCurrency(latestQuotation.profitAmount) +
            "\nSuggested Quotation: " +
            formatCurrency(latestQuotation.quotation) +
            "\nNote: Taxes are not included.";


        try {

            // Clipboard API works in secure contexts
            await navigator.clipboard.writeText(
                quotationText
            );

            copyMessage.textContent =
                "Quotation copied successfully!";

        } catch (error) {

            copyMessage.textContent =
                "Copy failed. Please copy the " +
                "amounts from the result above.";

        }

    }
);
