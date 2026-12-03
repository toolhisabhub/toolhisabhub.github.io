
/* ==========================================
   TOOLHISABHUB - HOME LOAN VS RENT
========================================== */


// 1. SELECT HTML ELEMENTS

const loanRentForm =
    document.getElementById("loanRentForm");

const housePriceInput =
    document.getElementById("housePrice");

const downPaymentInput =
    document.getElementById("downPayment");

const interestRateInput =
    document.getElementById("interestRate");

const loanTenureInput =
    document.getElementById("loanTenure");

const monthlyRentInput =
    document.getElementById("monthlyRent");

const rentIncreaseInput =
    document.getElementById("rentIncrease");

const compareYearsInput =
    document.getElementById("compareYears");

const comparisonResult =
    document.getElementById("comparisonResult");

const comparisonError =
    document.getElementById("comparisonError");

const rentTableBody =
    document.getElementById("rentTableBody");

const copyComparisonBtn =
    document.getElementById("copyComparisonBtn");

const copyStatus =
    document.getElementById("copyStatus");

const differenceNote =
    document.getElementById("differenceNote");


// 2. STORE LATEST RESULT

let latestComparison = null;


// 3. FORMAT INDIAN CURRENCY

function formatCurrency(amount) {

    return amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

}


// 4. CALCULATE MONTHLY HOME LOAN EMI

function calculateEMI(loanAmount, annualRate, years) {

    const numberOfMonths = years * 12;

    const monthlyRate = annualRate / 12 / 100;

    // No loan needed
    if (loanAmount === 0) {
        return 0;
    }

    // Handle zero interest
    if (monthlyRate === 0) {

        return loanAmount / numberOfMonths;

    }

    // Standard fixed-rate EMI formula
    const emi =
        loanAmount *
        monthlyRate /
        (
            1 - Math.pow(
                1 + monthlyRate,
                -numberOfMonths
            )
        );

    return emi;

}


// 5. CALCULATE TOTAL RENT PAYMENTS

function calculateRentPayments(
    initialRent,
    yearlyIncrease,
    years
) {

    let currentRent = initialRent;

    let totalRent = 0;

    const rentBreakdown = [];

    for (let year = 1; year <= years; year++) {

        // Annual rental cost
        const annualRent = currentRent * 12;

        // Add to total
        totalRent += annualRent;

        // Store current year
        rentBreakdown.push({
            year: year,
            monthlyRent: currentRent,
            annualRent: annualRent
        });

        // Increase for the NEXT year
        currentRent =
            currentRent *
            (1 + yearlyIncrease / 100);

    }

    return {
        totalRent,
        rentBreakdown
    };

}


// 6. MAIN COMPARISON FUNCTION

function calculateComparison(
    housePrice,
    downPaymentPercent,
    annualInterest,
    loanTenure,
    monthlyRent,
    rentIncrease,
    compareYears
) {

    // Initial cash payment
    const downPaymentAmount =
        housePrice * downPaymentPercent / 100;

    // Remaining amount to borrow
    const loanAmount =
        housePrice - downPaymentAmount;

    // Monthly loan EMI
    const emi = calculateEMI(
        loanAmount,
        annualInterest,
        loanTenure
    );

    // Down payment plus EMIs paid
    const buyingOutflow =
        downPaymentAmount +
        emi * compareYears * 12;

    // Calculate growing rent payments
    const rental = calculateRentPayments(
        monthlyRent,
        rentIncrease,
        compareYears
    );

    // Cash outflow comparison only
    const difference =
        buyingOutflow - rental.totalRent;

    return {
        downPaymentAmount,
        loanAmount,
        emi,
        buyingOutflow,
        rentalOutflow: rental.totalRent,
        rentBreakdown: rental.rentBreakdown,
        difference,
        compareYears
    };

}


// 7. HIDE OLD RESULT

function clearComparison() {

    comparisonResult.classList.add("d-none");

    comparisonError.textContent = "";

    copyStatus.textContent = "";

    latestComparison = null;

}


// 8. CLEAR WHEN INPUTS CHANGE

const comparisonInputs = [
    housePriceInput,
    downPaymentInput,
    interestRateInput,
    loanTenureInput,
    monthlyRentInput,
    rentIncreaseInput,
    compareYearsInput
];

comparisonInputs.forEach(function(input) {

    input.addEventListener(
        "input",
        clearComparison
    );

});


// 9. FORM SUBMIT EVENT

loanRentForm.addEventListener(
    "submit",
    function(event) {

        event.preventDefault();

        clearComparison();

        rentTableBody.innerHTML = "";


        // Validate blank and negative inputs
        const invalid = comparisonInputs.some(
            function(input) {

                const raw = input.value.trim();

                const value = Number(raw);

                return raw === "" ||
                       !Number.isFinite(value) ||
                       value < 0;

            }
        );

        if (invalid) {

            comparisonError.textContent =
                "Enter valid non-negative numbers.";

            return;

        }


        // Get numeric values
        const housePrice =
            Number(housePriceInput.value);

        const downPayment =
            Number(downPaymentInput.value);

        const interestRate =
            Number(interestRateInput.value);

        const loanTenure =
            Number(loanTenureInput.value);

        const monthlyRent =
            Number(monthlyRentInput.value);

        const rentIncrease =
            Number(rentIncreaseInput.value);

        const compareYears =
            Number(compareYearsInput.value);


        // Validate limits
        if (
            housePrice <= 0 ||
            downPayment > 100 ||
            interestRate > 100 ||
            rentIncrease > 100 ||
            !Number.isInteger(loanTenure) ||
            loanTenure < 1 ||
            loanTenure > 40 ||
            !Number.isInteger(compareYears) ||
            compareYears < 1 ||
            compareYears > loanTenure
        ) {

            comparisonError.textContent =
                "Check your values: house price must " +
                "be positive, percentages 0-100, " +
                "loan tenure 1-40 years, and " +
                "comparison years not more than " +
                "loan tenure.";

            return;

        }


        // Calculate everything
        const result = calculateComparison(
            housePrice,
            downPayment,
            interestRate,
            loanTenure,
            monthlyRent,
            rentIncrease,
            compareYears
        );


        // Check calculation output
        if (
            !Number.isFinite(result.emi) ||
            !Number.isFinite(result.buyingOutflow) ||
            !Number.isFinite(result.rentalOutflow)
        ) {

            comparisonError.textContent =
                "Calculation failed. Check the values.";

            return;

        }


        // Display calculated results
        document.getElementById(
            "resultDownPayment"
        ).textContent =
            formatCurrency(result.downPaymentAmount);

        document.getElementById(
            "resultLoanAmount"
        ).textContent =
            formatCurrency(result.loanAmount);

        document.getElementById(
            "resultEmi"
        ).textContent =
            formatCurrency(result.emi);

        document.getElementById(
            "resultBuyingOutflow"
        ).textContent =
            formatCurrency(result.buyingOutflow);

        document.getElementById(
            "resultRentOutflow"
        ).textContent =
            formatCurrency(result.rentalOutflow);

        document.getElementById(
            "resultDifference"
        ).textContent =
            formatCurrency(Math.abs(result.difference));


        // Explain the outflow difference
        if (result.difference > 0) {

            differenceNote.textContent =
                "Buying has higher cash outflow " +
                "during this period by " +
                formatCurrency(result.difference) +
                ". This does not mean renting " +
                "is financially better.";

        } else if (result.difference < 0) {

            differenceNote.textContent =
                "Renting has higher cash outflow " +
                "during this period by " +
                formatCurrency(Math.abs(result.difference)) +
                ". This does not mean buying " +
                "is financially better.";

        } else {

            differenceNote.textContent =
                "Both options have equal " +
                "cash outflow in this simplified model.";

        }


        // 10. GENERATE RENT TABLE

        result.rentBreakdown.forEach(
            function(item) {

                const tr =
                    document.createElement("tr");

                const yearCell =
                    document.createElement("td");

                const monthlyCell =
                    document.createElement("td");

                const annualCell =
                    document.createElement("td");

                yearCell.textContent = item.year;

                monthlyCell.textContent =
                    formatCurrency(item.monthlyRent);

                annualCell.textContent =
                    formatCurrency(item.annualRent);

                tr.appendChild(yearCell);
                tr.appendChild(monthlyCell);
                tr.appendChild(annualCell);

                rentTableBody.appendChild(tr);

            }
        );


        // Save for Copy button
        latestComparison = result;


        // Show result
        comparisonResult.classList.remove("d-none");

    }
);


// 11. COPY COMPARISON

copyComparisonBtn.addEventListener(
    "click",
    async function() {

        if (!latestComparison) {
            return;
        }

        const result = latestComparison;

        const text =
            "ToolHisabHub - Home Loan vs Rent\n" +
            "Period: " +
            result.compareYears + " years\n" +
            "Down Payment: " +
            formatCurrency(result.downPaymentAmount) + "\n" +
            "Loan Amount: " +
            formatCurrency(result.loanAmount) + "\n" +
            "Monthly EMI: " +
            formatCurrency(result.emi) + "\n" +
            "Buying Cash Outflow: " +
            formatCurrency(result.buyingOutflow) + "\n" +
            "Rental Cash Outflow: " +
            formatCurrency(result.rentalOutflow) + "\n" +
            "Cash Outflow Difference: " +
            formatCurrency(Math.abs(result.difference)) +
            "\nNote: Not a complete financial comparison.";


        try {

            await navigator.clipboard.writeText(text);

            copyStatus.textContent =
                "Comparison copied successfully!";

        } catch (error) {

            copyStatus.textContent =
                "Copy failed. Copy the values manually.";

        }

    }
);
