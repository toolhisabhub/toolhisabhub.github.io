
/* ==========================================
   TOOLHISABHUB - PLOT BUYING COST
========================================== */


// 1. SELECT HTML ELEMENTS

const plotForm =
    document.getElementById("plotForm");

const plotAreaInput =
    document.getElementById("plotArea");

const areaUnitInput =
    document.getElementById("areaUnit");

const pricePerGajInput =
    document.getElementById("pricePerGaj");

const stampDutyInput =
    document.getElementById("stampDuty");

const registrationInput =
    document.getElementById("registrationRate");

const legalChargesInput =
    document.getElementById("legalCharges");

const otherChargesInput =
    document.getElementById("otherCharges");

const plotResult =
    document.getElementById("plotResult");

const plotError =
    document.getElementById("plotError");

const copyPlotResultBtn =
    document.getElementById("copyPlotResult");

const copyStatus =
    document.getElementById("copyStatus");


// 2. SAVE LATEST RESULT

let latestPlotResult = null;


// 3. FORMAT INDIAN CURRENCY

function formatCurrency(amount) {

    return amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

}


// 4. CONVERT AREA INTO GAJ

function convertToGaj(area, unit) {

    // 1 Gaj = 9 Square Feet
    if (unit === "sqft") {

        return area / 9;

    }

    return area;

}


// 5. MAIN CALCULATION FUNCTION

function calculatePlotCost(
    area,
    unit,
    pricePerGaj,
    stampRate,
    registrationRate,
    legalCharges,
    otherCharges
) {

    // Convert area into Gaj
    const areaInGaj = convertToGaj(
        area,
        unit
    );

    // Calculate base plot value
    const basePlotValue =
        areaInGaj * pricePerGaj;

    // Calculate stamp duty
    const stampDuty =
        basePlotValue * stampRate / 100;

    // Calculate registration charge
    const registration =
        basePlotValue * registrationRate / 100;

    // Additional expenses
    const additionalExpenses =
        legalCharges + otherCharges;

    // Total purchase estimate
    const totalBuyingCost =
        basePlotValue +
        stampDuty +
        registration +
        additionalExpenses;

    return {
        areaInGaj,
        basePlotValue,
        stampDuty,
        registration,
        additionalExpenses,
        totalBuyingCost
    };

}


// 6. HIDE OLD RESULT

function clearPlotResult() {

    plotResult.classList.add("d-none");

    plotError.textContent = "";

    copyStatus.textContent = "";

    latestPlotResult = null;

}


// 7. CLEAR RESULT WHEN INPUT CHANGES

const plotInputs = [
    plotAreaInput,
    areaUnitInput,
    pricePerGajInput,
    stampDutyInput,
    registrationInput,
    legalChargesInput,
    otherChargesInput
];

plotInputs.forEach(function(input) {

    input.addEventListener(
        "input",
        clearPlotResult
    );

    input.addEventListener(
        "change",
        clearPlotResult
    );

});


// 8. FORM SUBMISSION

plotForm.addEventListener("submit", function(event) {

    // Prevent page refresh
    event.preventDefault();

    // Clear previous output
    clearPlotResult();


    // Check blank or invalid inputs
    const numericInputs = [
        plotAreaInput,
        pricePerGajInput,
        stampDutyInput,
        registrationInput,
        legalChargesInput,
        otherChargesInput
    ];

    const invalid = numericInputs.some(function(input) {

        const raw = input.value.trim();

        const value = Number(raw);

        return raw === "" ||
               !Number.isFinite(value) ||
               value < 0;

    });

    if (invalid) {

        plotError.textContent =
            "Please enter valid non-negative numbers.";

        return;

    }


    // Read numeric inputs
    const area = Number(plotAreaInput.value);

    const unit = areaUnitInput.value;

    const pricePerGaj =
        Number(pricePerGajInput.value);

    const stampRate =
        Number(stampDutyInput.value);

    const registrationRate =
        Number(registrationInput.value);

    const legalCharges =
        Number(legalChargesInput.value);

    const otherCharges =
        Number(otherChargesInput.value);


    // Validate area and percentages
    if (
        area <= 0 ||
        !["gaj", "sqft"].includes(unit) ||
        stampRate > 100 ||
        registrationRate > 100
    ) {

        plotError.textContent =
            "Enter a positive plot area and " +
            "valid rates between 0 and 100%.";

        return;

    }


    // Calculate buying cost
    const result = calculatePlotCost(
        area,
        unit,
        pricePerGaj,
        stampRate,
        registrationRate,
        legalCharges,
        otherCharges
    );


    // Validate result
    if (!Number.isFinite(result.totalBuyingCost)) {

        plotError.textContent =
            "Calculation failed. Check the values.";

        return;

    }


    // Display area in Gaj
    document.getElementById(
        "resultArea"
    ).textContent =
        result.areaInGaj.toLocaleString("en-IN", {
            maximumFractionDigits: 4
        }) + " Gaj";


    // Display base plot value
    document.getElementById(
        "basePlotValue"
    ).textContent =
        formatCurrency(result.basePlotValue);


    // Display stamp duty
    document.getElementById(
        "resultStampDuty"
    ).textContent =
        formatCurrency(result.stampDuty);


    // Display registration charge
    document.getElementById(
        "resultRegistration"
    ).textContent =
        formatCurrency(result.registration);


    // Display extra expenses
    document.getElementById(
        "resultExtra"
    ).textContent =
        formatCurrency(result.additionalExpenses);


    // Display total buying cost
    document.getElementById(
        "totalBuyingCost"
    ).textContent =
        formatCurrency(result.totalBuyingCost);


    // Save result for Copy button
    latestPlotResult = result;


    // Show result
    plotResult.classList.remove("d-none");

});


// 9. COPY RESULT BUTTON

copyPlotResultBtn.addEventListener(
    "click",
    async function() {

        if (!latestPlotResult) {
            return;
        }

        const result = latestPlotResult;

        const text =
            "ToolHisabHub - Plot Buying Cost\n" +
            "Area: " + result.areaInGaj.toFixed(2) +
            " Gaj\n" +
            "Plot Value: " +
            formatCurrency(result.basePlotValue) + "\n" +
            "Stamp Duty: " +
            formatCurrency(result.stampDuty) + "\n" +
            "Registration: " +
            formatCurrency(result.registration) + "\n" +
            "Additional Expenses: " +
            formatCurrency(result.additionalExpenses) + "\n" +
            "Total Buying Cost: " +
            formatCurrency(result.totalBuyingCost);

        try {

            await navigator.clipboard.writeText(text);

            copyStatus.textContent =
                "Calculation copied successfully!";

        } catch (error) {

            copyStatus.textContent =
                "Copy failed. Please copy the " +
                "result manually.";

        }

    }
);
