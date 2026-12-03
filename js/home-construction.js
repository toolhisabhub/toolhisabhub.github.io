
/* ==========================================
   TOOLHISABHUB - HOME CONSTRUCTION PLANNER
========================================== */


// 1. SELECT HTML ELEMENTS

const constructionForm =
    document.getElementById("constructionForm");

const builtUpAreaInput =
    document.getElementById("builtUpArea");

const floorsInput =
    document.getElementById("numberOfFloors");

const costPerSqftInput =
    document.getElementById("costPerSqft");

const contingencyInput =
    document.getElementById("contingencyRate");

const otherCostsInput =
    document.getElementById("otherCosts");

const constructionResult =
    document.getElementById("constructionResult");

const constructionError =
    document.getElementById("constructionError");

const copyConstructionBtn =
    document.getElementById("copyConstructionBtn");

const copyStatus =
    document.getElementById("copyStatus");


// 2. STORE LATEST RESULT

let latestConstructionResult = null;


// 3. FORMAT INDIAN CURRENCY

function formatCurrency(amount) {

    return amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

}


// 4. CALCULATE CONSTRUCTION BUDGET

function calculateConstruction(
    areaPerFloor,
    floors,
    costPerSqft,
    contingencyRate,
    otherCosts
) {

    // Calculate total built-up area
    const totalArea =
        areaPerFloor * floors;

    // Basic construction cost
    const basicCost =
        totalArea * costPerSqft;

    // Contingency on basic cost
    const contingencyCost =
        basicCost * contingencyRate / 100;

    // Final estimated budget
    const totalBudget =
        basicCost +
        contingencyCost +
        otherCosts;

    return {
        totalArea,
        basicCost,
        contingencyCost,
        otherCosts,
        totalBudget
    };

}


// 5. CLEAR PREVIOUS RESULT

function clearConstructionResult() {

    constructionResult.classList.add("d-none");

    constructionError.textContent = "";

    copyStatus.textContent = "";

    latestConstructionResult = null;

}


// 6. LISTEN TO INPUT CHANGES

const constructionInputs = [
    builtUpAreaInput,
    floorsInput,
    costPerSqftInput,
    contingencyInput,
    otherCostsInput
];

constructionInputs.forEach(function(input) {

    input.addEventListener(
        "input",
        clearConstructionResult
    );

});


// 7. FORM SUBMIT EVENT

constructionForm.addEventListener(
    "submit",
    function(event) {

        // Stop page refresh
        event.preventDefault();

        clearConstructionResult();


        // Check blank, negative or invalid input
        const invalid = constructionInputs.some(
            function(input) {

                const raw = input.value.trim();

                const value = Number(raw);

                return raw === "" ||
                       !Number.isFinite(value) ||
                       value < 0;

            }
        );

        if (invalid) {

            constructionError.textContent =
                "Enter valid non-negative numbers.";

            return;
        }


        // Read numeric values
        const area =
            Number(builtUpAreaInput.value);

        const floors =
            Number(floorsInput.value);

        const rate =
            Number(costPerSqftInput.value);

        const contingency =
            Number(contingencyInput.value);

        const other =
            Number(otherCostsInput.value);


        // Check allowed ranges
        if (
            area <= 0 ||
            !Number.isInteger(floors) ||
            floors < 1 ||
            floors > 20 ||
            contingency > 100
        ) {

            constructionError.textContent =
                "Area must be positive. " +
                "Floors must be whole numbers " +
                "from 1 to 20, and contingency " +
                "must be between 0% and 100%.";

            return;
        }


        // Run calculation
        const result = calculateConstruction(
            area,
            floors,
            rate,
            contingency,
            other
        );


        // Ensure calculation is finite
        if (!Number.isFinite(result.totalBudget)) {

            constructionError.textContent =
                "Calculation failed. Check the values.";

            return;
        }


        // Display built-up area
        document.getElementById(
            "totalArea"
        ).textContent =
            result.totalArea.toLocaleString(
                "en-IN",
                {
                    maximumFractionDigits: 2
                }
            ) + " sq ft";


        // Display basic cost
        document.getElementById(
            "basicCost"
        ).textContent =
            formatCurrency(result.basicCost);


        // Display contingency
        document.getElementById(
            "contingencyCost"
        ).textContent =
            formatCurrency(result.contingencyCost);


        // Display other expenses
        document.getElementById(
            "additionalCost"
        ).textContent =
            formatCurrency(result.otherCosts);


        // Display total budget
        document.getElementById(
            "totalBudget"
        ).textContent =
            formatCurrency(result.totalBudget);


        // Save latest values for copy
        latestConstructionResult = result;


        // Show result
        constructionResult.classList.remove(
            "d-none"
        );

    }
);


// 8. COPY BUDGET SUMMARY

copyConstructionBtn.addEventListener(
    "click",
    async function() {

        if (!latestConstructionResult) {
            return;
        }

        const result = latestConstructionResult;

        const text =
            "ToolHisabHub - Construction Budget\n" +
            "Total Built-up Area: " +
            result.totalArea.toFixed(2) +
            " sq ft\n" +
            "Basic Cost: " +
            formatCurrency(result.basicCost) +
            "\nContingency: " +
            formatCurrency(result.contingencyCost) +
            "\nOther Expenses: " +
            formatCurrency(result.otherCosts) +
            "\nEstimated Total: " +
            formatCurrency(result.totalBudget);


        try {

            await navigator.clipboard.writeText(text);

            copyStatus.textContent =
                "Budget copied successfully!";

        } catch (error) {

            copyStatus.textContent =
                "Copy failed. Please copy the " +
                "values manually.";

        }

    }
);
