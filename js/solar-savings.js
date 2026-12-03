
/* =========================================
   TOOLHISABHUB - SOLAR SAVINGS CALCULATOR
========================================= */


// 1. SELECT HTML ELEMENTS

const solarForm =
    document.getElementById("solarForm");

const capacityInput =
    document.getElementById("solarCapacity");

const sunHoursInput =
    document.getElementById("sunHours");

const performanceInput =
    document.getElementById("performanceRatio");

const rateInput =
    document.getElementById("electricityRate");

const costInput =
    document.getElementById("installationCost");

const subsidyInput =
    document.getElementById("subsidyAmount");

const selfUseInput =
    document.getElementById("selfUse");

const solarResult =
    document.getElementById("solarResult");

const solarError =
    document.getElementById("solarError");


// 2. FORMAT MONEY

function formatCurrency(amount) {

    return amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

}


// 3. FORMAT ELECTRICITY UNITS

function formatUnits(units) {

    return units.toLocaleString("en-IN", {
        maximumFractionDigits: 2
    }) + " kWh";

}


// 4. CALCULATE SOLAR SAVINGS

function calculateSolar(
    capacity,
    sunHours,
    performanceRatio,
    rate,
    cost,
    subsidy,
    selfUse
) {

    // Monthly generation (30-day model)
    const monthlyGeneration =
        capacity *
        sunHours *
        30 *
        (performanceRatio / 100);

    // Annualized generation
    const annualGeneration =
        monthlyGeneration * 12;

    // Energy used to offset electricity purchases
    const usedEnergy =
        monthlyGeneration * (selfUse / 100);

    // Estimated monthly savings
    const monthlySavings =
        usedEnergy * rate;

    // Estimated annual savings
    const annualSavings =
        monthlySavings * 12;

    // Installation cost after subsidy
    const netCost =
        cost - subsidy;

    // Simple payback period
    const paybackPeriod =
        annualSavings > 0
            ? netCost / annualSavings
            : null;

    return {
        monthlyGeneration,
        annualGeneration,
        monthlySavings,
        annualSavings,
        netCost,
        paybackPeriod
    };

}


// 5. HANDLE FORM SUBMISSION

solarForm.addEventListener(
    "submit",
    function(event) {

        event.preventDefault();

        solarResult.classList.add("d-none");

        solarError.textContent = "";


        // All input elements
        const inputs = [
            capacityInput,
            sunHoursInput,
            performanceInput,
            rateInput,
            costInput,
            subsidyInput,
            selfUseInput
        ];


        // Check for blank/invalid inputs
        const invalidInput = inputs.some(function(input) {

            const raw = input.value.trim();

            const value = Number(raw);

            return raw === "" ||
                   !Number.isFinite(value);

        });


        if (invalidInput) {

            solarError.textContent =
                "Please enter valid numeric values.";

            return;

        }


        // Convert input values to numbers
        const capacity = Number(capacityInput.value);

        const sunHours = Number(sunHoursInput.value);

        const performance =
            Number(performanceInput.value);

        const rate = Number(rateInput.value);

        const cost = Number(costInput.value);

        const subsidy = Number(subsidyInput.value);

        const selfUse = Number(selfUseInput.value);


        // Validate ranges
        if (
            capacity <= 0 ||
            sunHours <= 0 ||
            sunHours > 24 ||
            performance <= 0 ||
            performance > 100 ||
            rate < 0 ||
            cost < 0 ||
            subsidy < 0 ||
            subsidy > cost ||
            selfUse < 0 ||
            selfUse > 100
        ) {

            solarError.textContent =
                "Check values: positive capacity, " +
                "sun hours up to 24, percentages " +
                "within 0-100 and subsidy not " +
                "greater than installation cost.";

            return;

        }


        // Run calculation
        const result = calculateSolar(
            capacity,
            sunHours,
            performance,
            rate,
            cost,
            subsidy,
            selfUse
        );


        // Show generation
        document.getElementById(
            "monthlyGeneration"
        ).textContent =
            formatUnits(result.monthlyGeneration);

        document.getElementById(
            "annualGeneration"
        ).textContent =
            formatUnits(result.annualGeneration);


        // Show savings
        document.getElementById(
            "monthlySavings"
        ).textContent =
            formatCurrency(result.monthlySavings);

        document.getElementById(
            "annualSavings"
        ).textContent =
            formatCurrency(result.annualSavings);


        // Show net installation cost
        document.getElementById(
            "netCost"
        ).textContent =
            formatCurrency(result.netCost);


        // Show payback period
        const paybackText =
            result.paybackPeriod === null
                ? "Not available"
                : result.paybackPeriod.toFixed(2) +
                  " years";

        document.getElementById(
            "paybackPeriod"
        ).textContent = paybackText;


        // Display the result
        solarResult.classList.remove("d-none");

    }
);


// 6. HIDE OLD RESULTS WHEN INPUT CHANGES

[
    capacityInput,
    sunHoursInput,
    performanceInput,
    rateInput,
    costInput,
    subsidyInput,
    selfUseInput
].forEach(function(input) {

    input.addEventListener("input", function() {

        solarResult.classList.add("d-none");

        solarError.textContent = "";

    });

});
