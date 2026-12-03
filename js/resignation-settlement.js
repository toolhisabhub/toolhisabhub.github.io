
/* ==========================================
   TOOLHISABHUB - RESIGNATION SETTLEMENT
========================================== */


// 1. SELECT HTML ELEMENTS

const settlementForm =
    document.getElementById("settlementForm");

const monthlySalaryInput =
    document.getElementById("monthlySalary");

const pendingDaysInput =
    document.getElementById("pendingDays");

const payrollDivisorInput =
    document.getElementById("payrollDivisor");

const unusedLeavesInput =
    document.getElementById("unusedLeaves");

const leaveSalaryInput =
    document.getElementById("leaveSalaryBasis");

const bonusInput =
    document.getElementById("bonusAmount");

const reimbursementInput =
    document.getElementById("reimbursement");

const gratuityInput =
    document.getElementById("gratuity");

const noticeRecoveryInput =
    document.getElementById("noticeRecovery");

const advanceRecoveryInput =
    document.getElementById("advanceRecovery");

const taxDeductionsInput =
    document.getElementById("taxDeductions");

const settlementResult =
    document.getElementById("settlementResult");

const settlementError =
    document.getElementById("settlementError");

const settlementLabel =
    document.getElementById("settlementLabel");

const resultNet =
    document.getElementById("resultNet");

const copySettlementBtn =
    document.getElementById("copySettlementBtn");

const printSettlementBtn =
    document.getElementById("printSettlementBtn");

const copyStatus =
    document.getElementById("copyStatus");


// 2. STORE CURRENT RESULT

let latestSettlement = null;


// 3. FORMAT INDIAN CURRENCY

function formatCurrency(amount) {

    return amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

}


// 4. SETTLEMENT CALCULATION FUNCTION

function calculateSettlement(data) {

    // Pending salary for unpaid days
    const pendingSalary =
        (data.monthlySalary / data.divisor) *
        data.pendingDays;

    // Leave encashment using entered salary basis
    const leaveEncashment =
        (data.leaveSalary / data.divisor) *
        data.unusedLeaves;

    // Bonus and reimbursement
    const bonusAndReimbursement =
        data.bonus + data.reimbursement;

    // Total earnings
    const totalEarnings =
        pendingSalary +
        leaveEncashment +
        bonusAndReimbursement +
        data.gratuity;

    // All deductions and recoveries
    const totalDeductions =
        data.noticeRecovery +
        data.advanceRecovery +
        data.taxDeductions;

    // Net settlement
    const netSettlement =
        totalEarnings - totalDeductions;

    return {
        pendingSalary,
        leaveEncashment,
        bonusAndReimbursement,
        gratuity: data.gratuity,
        totalEarnings,
        totalDeductions,
        netSettlement
    };

}


// 5. CLEAR OLD RESULTS

function clearSettlement() {

    settlementResult.classList.add("d-none");

    settlementError.textContent = "";

    copyStatus.textContent = "";

    latestSettlement = null;

}


// 6. GET ALL INPUTS

const settlementInputs = [
    monthlySalaryInput,
    pendingDaysInput,
    payrollDivisorInput,
    unusedLeavesInput,
    leaveSalaryInput,
    bonusInput,
    reimbursementInput,
    gratuityInput,
    noticeRecoveryInput,
    advanceRecoveryInput,
    taxDeductionsInput
];


// 7. HIDE OLD RESULTS WHEN VALUES CHANGE

settlementInputs.forEach(function(input) {

    input.addEventListener(
        "input",
        clearSettlement
    );

});


// 8. FORM SUBMISSION

settlementForm.addEventListener(
    "submit",
    function(event) {

        event.preventDefault();

        clearSettlement();


        // Check missing, negative or invalid values
        const invalid = settlementInputs.some(
            function(input) {

                const raw = input.value.trim();
                const value = Number(raw);

                return raw === "" ||
                       !Number.isFinite(value) ||
                       value < 0;

            }
        );

        if (invalid) {

            settlementError.textContent =
                "Please enter valid non-negative numbers.";

            return;
        }


        // Read inputs
        const data = {

            monthlySalary:
                Number(monthlySalaryInput.value),

            pendingDays:
                Number(pendingDaysInput.value),

            divisor:
                Number(payrollDivisorInput.value),

            unusedLeaves:
                Number(unusedLeavesInput.value),

            leaveSalary:
                Number(leaveSalaryInput.value),

            bonus:
                Number(bonusInput.value),

            reimbursement:
                Number(reimbursementInput.value),

            gratuity:
                Number(gratuityInput.value),

            noticeRecovery:
                Number(noticeRecoveryInput.value),

            advanceRecovery:
                Number(advanceRecoveryInput.value),

            taxDeductions:
                Number(taxDeductionsInput.value)

        };


        // Additional validation
        if (
            data.divisor <= 0 ||
            data.pendingDays > data.divisor ||
            data.unusedLeaves > 365
        ) {

            settlementError.textContent =
                "Divisor must be positive. Pending " +
                "salary days cannot exceed divisor " +
                "and unused leave must be 0-365.";

            return;
        }


        // Calculate
        const result = calculateSettlement(data);


        // Check result
        if (
            !Number.isFinite(result.netSettlement) ||
            !Number.isFinite(result.totalEarnings) ||
            !Number.isFinite(result.totalDeductions)
        ) {

            settlementError.textContent =
                "Calculation failed. Check your values.";

            return;
        }


        // Display salary
        document.getElementById(
            "resultSalary"
        ).textContent =
            formatCurrency(result.pendingSalary);


        // Display leave encashment
        document.getElementById(
            "resultLeave"
        ).textContent =
            formatCurrency(result.leaveEncashment);


        // Display bonus and reimbursement
        document.getElementById(
            "resultBonus"
        ).textContent =
            formatCurrency(result.bonusAndReimbursement);


        // Display gratuity
        document.getElementById(
            "resultGratuity"
        ).textContent =
            formatCurrency(result.gratuity);


        // Display total earnings
        document.getElementById(
            "resultEarnings"
        ).textContent =
            formatCurrency(result.totalEarnings);


        // Display total deductions
        document.getElementById(
            "resultDeductions"
        ).textContent =
            formatCurrency(result.totalDeductions);


        // Display either payable or recoverable amount
        if (result.netSettlement >= 0) {

            settlementLabel.textContent =
                "Estimated Net Settlement";

            resultNet.textContent =
                formatCurrency(result.netSettlement);

            resultNet.classList.add("positive");
            resultNet.classList.remove("negative");

        } else {

            settlementLabel.textContent =
                "Estimated Amount Recoverable";

            resultNet.textContent =
                formatCurrency(
                    Math.abs(result.netSettlement)
                );

            resultNet.classList.add("negative");
            resultNet.classList.remove("positive");

        }


        // Save latest result
        latestSettlement = result;


        // Show result box
        settlementResult.classList.remove("d-none");

    }
);


// 9. COPY RESULT

copySettlementBtn.addEventListener(
    "click",
    async function() {

        if (!latestSettlement) {
            return;
        }

        const r = latestSettlement;

        const netLabel =
            r.netSettlement >= 0
                ? "Estimated Net Settlement"
                : "Estimated Amount Recoverable";

        const text =
            "ToolHisabHub - Resignation Settlement\n" +
            "Pending Salary: " +
            formatCurrency(r.pendingSalary) + "\n" +
            "Leave Encashment: " +
            formatCurrency(r.leaveEncashment) + "\n" +
            "Bonus and Reimbursement: " +
            formatCurrency(r.bonusAndReimbursement) + "\n" +
            "Gratuity Entered: " +
            formatCurrency(r.gratuity) + "\n" +
            "Total Earnings: " +
            formatCurrency(r.totalEarnings) + "\n" +
            "Total Deductions: " +
            formatCurrency(r.totalDeductions) + "\n" +
            netLabel + ": " +
            formatCurrency(Math.abs(r.netSettlement)) +
            "\nNote: Illustrative estimate only.";

        try {

            await navigator.clipboard.writeText(text);

            copyStatus.textContent =
                "Settlement copied successfully!";

        } catch (error) {

            copyStatus.textContent =
                "Copy failed. Please copy " +
                "the amounts manually.";

        }

    }
);


// 10. PRINT / SAVE AS PDF

printSettlementBtn.addEventListener(
    "click",
    function() {

        if (!latestSettlement) {
            return;
        }

        window.print();

    }
);
