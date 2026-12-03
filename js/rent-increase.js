
/* ==========================================
   TOOLHISABHUB - RENT INCREASE CALCULATOR
========================================== */


// 1. SELECT HTML ELEMENTS

const rentForm =
    document.getElementById("rentForm");

const currentRentInput =
    document.getElementById("currentRent");

const increaseRateInput =
    document.getElementById("increaseRate");

const durationInput =
    document.getElementById("duration");

const rentResult =
    document.getElementById("rentResult");

const finalRentText =
    document.getElementById("finalRent");

const totalRentText =
    document.getElementById("totalRent");

const rentTableBody =
    document.getElementById("rentTableBody");

const rentError =
    document.getElementById("rentError");


// 2. FORMAT CURRENCY

function formatCurrency(amount) {

    return amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

}


// 3. CALCULATE RENT

function calculateRent(monthlyRent, rate, years) {

    let totalRent = 0;

    let currentMonthlyRent = monthlyRent;

    const yearlyData = [];

    // Generate data year by year
    for (let year = 1; year <= years; year++) {

        // Rent paid during this year
        const annualRent = currentMonthlyRent * 12;

        // Add annual rent to total
        totalRent += annualRent;

        // Save current year's data
        yearlyData.push({
            year: year,
            monthlyRent: currentMonthlyRent,
            annualRent: annualRent
        });

        // Increase rent for NEXT year
        currentMonthlyRent =
            currentMonthlyRent * (1 + rate / 100);

    }

    return {

        yearlyData: yearlyData,

        totalRent: totalRent,

        finalRent: yearlyData[years - 1].monthlyRent

    };

}


// 4. FORM SUBMISSION

rentForm.addEventListener("submit", function(event) {

    // Prevent page refresh
    event.preventDefault();

    // Clear previous results
    rentResult.classList.add("d-none");

    rentError.textContent = "";

    rentTableBody.innerHTML = "";


    // Get values from HTML inputs
    const rawRent = currentRentInput.value.trim();

    const rawRate = increaseRateInput.value.trim();

    const rawYears = durationInput.value.trim();


    // Convert strings into numbers
    const monthlyRent = Number(rawRent);

    const rate = Number(rawRate);

    const years = Number(rawYears);


    // Validate user inputs
    if (
        rawRent === "" ||
        rawRate === "" ||
        rawYears === "" ||
        !Number.isFinite(monthlyRent) ||
        !Number.isFinite(rate) ||
        !Number.isFinite(years) ||
        monthlyRent <= 0 ||
        rate < 0 ||
        rate > 100 ||
        !Number.isInteger(years) ||
        years < 1 ||
        years > 30
    ) {

        rentError.textContent =
            "Enter valid rent, increase rate " +
            "(0-100%) and duration (1-30 years).";

        return;

    }


    // Call calculation function
    const result = calculateRent(
        monthlyRent,
        rate,
        years
    );


    // Display summary values
    finalRentText.textContent =
        formatCurrency(result.finalRent);

    totalRentText.textContent =
        formatCurrency(result.totalRent);


    // 5. CREATE TABLE ROWS

    result.yearlyData.forEach(function(item) {

        // Create table row
        const tr = document.createElement("tr");

        // Year cell
        const yearCell = document.createElement("td");

        yearCell.textContent = item.year;

        // Monthly rent cell
        const monthlyCell = document.createElement("td");

        monthlyCell.textContent =
            formatCurrency(item.monthlyRent);

        // Annual rent cell
        const annualCell = document.createElement("td");

        annualCell.textContent =
            formatCurrency(item.annualRent);


        // Add cells to table row
        tr.appendChild(yearCell);

        tr.appendChild(monthlyCell);

        tr.appendChild(annualCell);


        // Add row to table body
        rentTableBody.appendChild(tr);

    });


    // Show result section
    rentResult.classList.remove("d-none");

});
