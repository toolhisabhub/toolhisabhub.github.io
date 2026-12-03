
/* ==========================================
   TOOLHISABHUB - JOB OFFER COMPARISON
========================================== */


// 1. SELECT HTML ELEMENTS

const jobForm =
    document.getElementById("jobForm");

const jobResult =
    document.getElementById("jobResult");

const jobError =
    document.getElementById("jobError");

const higherOffer =
    document.getElementById("higherOffer");

const offerDifference =
    document.getElementById("offerDifference");

const copyJobBtn =
    document.getElementById("copyJobBtn");

const printJobBtn =
    document.getElementById("printJobBtn");

const copyStatus =
    document.getElementById("copyStatus");


// 2. STORE LATEST COMPARISON

let latestJobComparison = null;


// 3. FORMAT INDIAN CURRENCY

function formatCurrency(amount) {

    return amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

}


// 4. READ ONE COMPANY'S VALUES

function readOffer(suffix) {

    const get = function(prefix) {

        return document.getElementById(
            prefix + suffix
        );

    };

    return {

        name: get("company").value.trim(),

        salaryRaw: get("salary").value.trim(),

        bonusRaw: get("bonus").value.trim(),

        benefitsRaw: get("benefits").value.trim(),

        commuteRaw: get("commute").value.trim(),

        otherRaw: get("other").value.trim()

    };

}


// 5. VALIDATE ONE OFFER

function validateOffer(offer) {

    if (offer.name === "") {
        return false;
    }

    const values = [
        offer.salaryRaw,
        offer.bonusRaw,
        offer.benefitsRaw,
        offer.commuteRaw,
        offer.otherRaw
    ];

    return values.every(function(value) {

        return value !== "" &&
               Number.isFinite(Number(value)) &&
               Number(value) >= 0;

    });

}


// 6. CALCULATE ONE JOB OFFER

function calculateOffer(offer) {

    const monthlySalary =
        Number(offer.salaryRaw);

    const annualBonus =
        Number(offer.bonusRaw);

    const annualBenefits =
        Number(offer.benefitsRaw);

    const monthlyCommute =
        Number(offer.commuteRaw);

    const monthlyOther =
        Number(offer.otherRaw);


    // Annual salary
    const annualSalary =
        monthlySalary * 12;

    // Total annual bonus and benefits
    const extras =
        annualBonus + annualBenefits;

    // Annual work-related expenses
    const annualExpenses =
        (monthlyCommute + monthlyOther) * 12;

    // Adjusted annual financial value
    const adjustedValue =
        annualSalary + extras - annualExpenses;


    return {

        name: offer.name,
        annualSalary,
        extras,
        annualExpenses,
        adjustedValue

    };

}


// 7. CLEAR PREVIOUS RESULT

function clearJobResult() {

    jobResult.classList.add("d-none");

    jobError.textContent = "";

    copyStatus.textContent = "";

    latestJobComparison = null;

}


// 8. LISTEN TO INPUT CHANGES

jobForm.querySelectorAll("input").forEach(
    function(input) {

        input.addEventListener(
            "input",
            clearJobResult
        );

    }
);


// 9. FORM SUBMISSION

jobForm.addEventListener(
    "submit",
    function(event) {

        event.preventDefault();

        clearJobResult();


        // Read both offers
        const offerA = readOffer("A");

        const offerB = readOffer("B");


        // Validate both offers
        if (
            !validateOffer(offerA) ||
            !validateOffer(offerB)
        ) {

            jobError.textContent =
                "Enter valid company names " +
                "and non-negative financial values.";

            return;

        }


        // Run calculations
        const a = calculateOffer(offerA);

        const b = calculateOffer(offerB);


        if (
            !Number.isFinite(a.adjustedValue) ||
            !Number.isFinite(b.adjustedValue)
        ) {

            jobError.textContent =
                "Calculation failed. Check the amounts.";

            return;

        }


        // Show company names safely
        document.getElementById(
            "resultCompanyA"
        ).textContent = a.name;

        document.getElementById(
            "resultCompanyB"
        ).textContent = b.name;


        // Show annual salary
        document.getElementById(
            "annualSalaryA"
        ).textContent =
            formatCurrency(a.annualSalary);

        document.getElementById(
            "annualSalaryB"
        ).textContent =
            formatCurrency(b.annualSalary);


        // Show bonus and benefits
        document.getElementById(
            "extrasA"
        ).textContent =
            formatCurrency(a.extras);

        document.getElementById(
            "extrasB"
        ).textContent =
            formatCurrency(b.extras);


        // Show work expenses
        document.getElementById(
            "expensesA"
        ).textContent =
            formatCurrency(a.annualExpenses);

        document.getElementById(
            "expensesB"
        ).textContent =
            formatCurrency(b.annualExpenses);


        // Show adjusted annual values
        document.getElementById(
            "valueA"
        ).textContent =
            formatCurrency(a.adjustedValue);

        document.getElementById(
            "valueB"
        ).textContent =
            formatCurrency(b.adjustedValue);


        // Calculate absolute difference
        const difference = Math.abs(
            a.adjustedValue - b.adjustedValue
        );


        // Determine higher financial value
        if (a.adjustedValue > b.adjustedValue) {

            higherOffer.textContent = a.name;

            offerDifference.textContent =
                "Higher by " +
                formatCurrency(difference) +
                " per year in this estimate.";

        } else if (
            b.adjustedValue > a.adjustedValue
        ) {

            higherOffer.textContent = b.name;

            offerDifference.textContent =
                "Higher by " +
                formatCurrency(difference) +
                " per year in this estimate.";

        } else {

            higherOffer.textContent =
                "Both Offers Equal";

            offerDifference.textContent =
                "No difference in estimated " +
                "annual financial value.";

        }


        // Save result for Copy button
        latestJobComparison = {
            a,
            b,
            difference
        };


        // Display result section
        jobResult.classList.remove("d-none");

    }
);


// 10. COPY COMPARISON

copyJobBtn.addEventListener(
    "click",
    async function() {

        if (!latestJobComparison) {
            return;
        }

        const a = latestJobComparison.a;
        const b = latestJobComparison.b;


        const text =
            "ToolHisabHub - Job Offer Comparison\n" +
            "\n" + a.name + "\n" +
            "Annual Salary: " +
            formatCurrency(a.annualSalary) + "\n" +
            "Bonus + Benefits: " +
            formatCurrency(a.extras) + "\n" +
            "Annual Work Costs: " +
            formatCurrency(a.annualExpenses) + "\n" +
            "Adjusted Annual Value: " +
            formatCurrency(a.adjustedValue) + "\n" +

            "\n" + b.name + "\n" +
            "Annual Salary: " +
            formatCurrency(b.annualSalary) + "\n" +
            "Bonus + Benefits: " +
            formatCurrency(b.extras) + "\n" +
            "Annual Work Costs: " +
            formatCurrency(b.annualExpenses) + "\n" +
            "Adjusted Annual Value: " +
            formatCurrency(b.adjustedValue) + "\n" +

            "\nAnnual Difference: " +
            formatCurrency(latestJobComparison.difference) +
            "\nNote: Simplified comparison only.";


        try {

            await navigator.clipboard.writeText(text);

            copyStatus.textContent =
                "Comparison copied successfully!";

        } catch (error) {

            copyStatus.textContent =
                "Copy failed. Please copy " +
                "the values manually.";

        }

    }
);


// 11. PRINT / SAVE AS PDF

printJobBtn.addEventListener(
    "click",
    function() {

        if (!latestJobComparison) {
            return;
        }

        window.print();

    }
);
