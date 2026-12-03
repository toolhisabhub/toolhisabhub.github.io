
/* ===================================
   TOOLHISABHUB SALARY CALCULATOR
=================================== */

// 1. Select HTML elements

const salaryForm =
    document.getElementById("salaryForm");

const basicInput =
    document.getElementById("basicSalary");

const hraInput =
    document.getElementById("hra");

const allowancesInput =
    document.getElementById("allowances");

const pfRateInput =
    document.getElementById("pfRate");

const deductionsInput =
    document.getElementById("otherDeductions");

const salaryResult =
    document.getElementById("salaryResult");

const salaryError =
    document.getElementById("salaryError");


// 2. Format numbers in Indian currency

function formatCurrency(amount) {

    return amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

}


// 3. Calculate salary

function calculateSalary(
    basic,
    hra,
    allowances,
    pfRate,
    otherDeductions
) {

    // Total monthly earnings
    const grossSalary =
        basic + hra + allowances;

    // Simplified employee PF calculation
    const pfAmount =
        basic * pfRate / 100;

    // Total deductions
    const totalDeductions =
        pfAmount + otherDeductions;

    // Estimated monthly take-home
    const netSalary =
        grossSalary - totalDeductions;

    // Annualized monthly take-home
    const annualSalary =
        netSalary * 12;

    return {
        grossSalary,
        pfAmount,
        totalDeductions,
        netSalary,
        annualSalary
    };

}


// 4. Handle form submission

salaryForm.addEventListener("submit", function(event) {

    // Prevent page reload
    event.preventDefault();

    // Clear previous messages
    salaryResult.classList.add("d-none");
    salaryError.textContent = "";

    // Read raw values
    const fields = [
        basicInput,
        hraInput,
        allowancesInput,
        pfRateInput,
        deductionsInput
    ];

    // Validate every value
    const invalidField = fields.some(input => {

        const value = input.value.trim();
        const number = Number(value);

        return value === "" ||
               !Number.isFinite(number) ||
               number < 0;

    });

    const pfRate = Number(pfRateInput.value);

    if (invalidField || pfRate > 100) {

        salaryError.textContent =
            "Please enter valid non-negative amounts and a PF rate between 0 and 100.";

        return;
    }

    // Convert input text into numbers
    const basic = Number(basicInput.value);
    const hra = Number(hraInput.value);
    const allowances = Number(allowancesInput.value);
    const otherDeductions =
        Number(deductionsInput.value);

    // Call calculation function
    const result = calculateSalary(
        basic,
        hra,
        allowances,
        pfRate,
        otherDeductions
    );

    // Validate result
    if (result.netSalary < 0) {

        salaryError.textContent =
            "Deductions cannot exceed gross salary in this calculator.";

        return;
    }

    // Display calculation result
    document.getElementById("grossSalary").textContent =
        formatCurrency(result.grossSalary);

    document.getElementById("pfAmount").textContent =
        formatCurrency(result.pfAmount);

    document.getElementById("totalDeductions").textContent =
        formatCurrency(result.totalDeductions);

    document.getElementById("netSalary").textContent =
        formatCurrency(result.netSalary);

    document.getElementById("annualSalary").textContent =
        formatCurrency(result.annualSalary);

    // Make result visible
    salaryResult.classList.remove("d-none");

});
