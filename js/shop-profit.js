
/* ==========================================
   TOOLHISABHUB - SMALL SHOP PROFIT
========================================== */


// 1. SELECT HTML ELEMENTS

const shopForm =
    document.getElementById("shopForm");

const dailySalesInput =
    document.getElementById("dailySales");

const dailyPurchaseInput =
    document.getElementById("dailyPurchase");

const workingDaysInput =
    document.getElementById("workingDays");

const shopRentInput =
    document.getElementById("shopRent");

const staffSalaryInput =
    document.getElementById("staffSalary");

const electricityBillInput =
    document.getElementById("electricityBill");

const otherExpensesInput =
    document.getElementById("otherExpenses");

const shopResult =
    document.getElementById("shopResult");

const shopError =
    document.getElementById("shopError");

const copyShopResultBtn =
    document.getElementById("copyShopResult");

const copyStatus =
    document.getElementById("copyStatus");

const profitLabel =
    document.getElementById("profitLabel");

const netProfitDisplay =
    document.getElementById("netProfit");


// 2. STORE LATEST RESULT

let latestShopResult = null;


// 3. FORMAT MONEY

function formatCurrency(amount) {

    return amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

}


// 4. SHOP PROFIT CALCULATION FUNCTION

function calculateShopProfit(
    dailySales,
    dailyGoodsCost,
    days,
    rent,
    salary,
    electricity,
    other
) {

    // Monthly revenue
    const monthlySales = dailySales * days;

    // Monthly cost of goods SOLD
    const monthlyPurchase = dailyGoodsCost * days;

    // Profit before shop operating expenses
    const grossProfit =
        monthlySales - monthlyPurchase;

    // Total monthly operating expenses
    const totalExpenses =
        rent + salary + electricity + other;

    // Final estimated profit or loss
    const netProfit =
        grossProfit - totalExpenses;

    // Profit as percentage of sales
    const profitMargin =
        monthlySales > 0
            ? (netProfit / monthlySales) * 100
            : null;

    return {
        monthlySales,
        monthlyPurchase,
        grossProfit,
        totalExpenses,
        netProfit,
        profitMargin
    };

}


// 5. CLEAR OLD RESULTS

function clearShopResult() {

    shopResult.classList.add("d-none");

    shopError.textContent = "";

    copyStatus.textContent = "";

    latestShopResult = null;

}


// 6. LISTEN FOR INPUT CHANGES

const allInputs = [
    dailySalesInput,
    dailyPurchaseInput,
    workingDaysInput,
    shopRentInput,
    staffSalaryInput,
    electricityBillInput,
    otherExpensesInput
];

allInputs.forEach(function(input) {

    input.addEventListener(
        "input",
        clearShopResult
    );

});


// 7. FORM SUBMISSION

shopForm.addEventListener("submit", function(event) {

    // Stop page refresh
    event.preventDefault();

    clearShopResult();

    // Validate every input
    const invalid = allInputs.some(function(input) {

        const raw = input.value.trim();
        const value = Number(raw);

        return raw === "" ||
               !Number.isFinite(value) ||
               value < 0;

    });

    const days = Number(workingDaysInput.value);

    if (
        invalid ||
        !Number.isInteger(days) ||
        days < 1 ||
        days > 31
    ) {

        shopError.textContent =
            "Enter valid non-negative amounts " +
            "and operating days between 1 and 31.";

        return;

    }


    // Read numeric values
    const dailySales =
        Number(dailySalesInput.value);

    const dailyGoodsCost =
        Number(dailyPurchaseInput.value);

    const rent =
        Number(shopRentInput.value);

    const salary =
        Number(staffSalaryInput.value);

    const electricity =
        Number(electricityBillInput.value);

    const other =
        Number(otherExpensesInput.value);


    // Calculate result
    const result = calculateShopProfit(
        dailySales,
        dailyGoodsCost,
        days,
        rent,
        salary,
        electricity,
        other
    );


    // Update result fields
    document.getElementById(
        "monthlySales"
    ).textContent =
        formatCurrency(result.monthlySales);

    document.getElementById(
        "monthlyPurchase"
    ).textContent =
        formatCurrency(result.monthlyPurchase);

    document.getElementById(
        "grossProfit"
    ).textContent =
        formatCurrency(result.grossProfit);

    document.getElementById(
        "totalExpenses"
    ).textContent =
        formatCurrency(result.totalExpenses);


    // Show profit OR loss
    if (result.netProfit >= 0) {

        profitLabel.textContent =
            "Estimated Net Profit";

        netProfitDisplay.textContent =
            formatCurrency(result.netProfit);

        netProfitDisplay.classList.add(
            "profit-positive"
        );

        netProfitDisplay.classList.remove(
            "profit-negative"
        );

    } else {

        profitLabel.textContent =
            "Estimated Net Loss";

        netProfitDisplay.textContent =
            formatCurrency(Math.abs(result.netProfit));

        netProfitDisplay.classList.add(
            "profit-negative"
        );

        netProfitDisplay.classList.remove(
            "profit-positive"
        );

    }


    // Show margin
    const marginText =
        result.profitMargin === null
            ? "N/A (zero sales)"
            : result.profitMargin.toFixed(2) + "%";

    document.getElementById(
        "profitMargin"
    ).textContent = marginText;


    // Save result for Copy button
    latestShopResult = result;

    // Show result box
    shopResult.classList.remove("d-none");

});


// 8. COPY RESULT BUTTON

copyShopResultBtn.addEventListener(
    "click",
    async function() {

        if (!latestShopResult) {
            return;
        }

        const result = latestShopResult;

        const status =
            result.netProfit >= 0 ? "Profit" : "Loss";

        const text =
            "ToolHisabHub - Shop Profit Summary\n" +
            "Monthly Sales: " +
            formatCurrency(result.monthlySales) + "\n" +
            "Cost of Goods Sold: " +
            formatCurrency(result.monthlyPurchase) + "\n" +
            "Gross Profit: " +
            formatCurrency(result.grossProfit) + "\n" +
            "Operating Expenses: " +
            formatCurrency(result.totalExpenses) + "\n" +
            "Estimated Net " + status + ": " +
            formatCurrency(Math.abs(result.netProfit)) +
            "\nProfit Margin: " +
            (
                result.profitMargin === null
                    ? "N/A"
                    : result.profitMargin.toFixed(2) + "%"
            );

        try {

            await navigator.clipboard.writeText(text);

            copyStatus.textContent =
                "Result copied successfully!";

        } catch (error) {

            copyStatus.textContent =
                "Copy failed. Please copy the " +
                "values from the result above.";

        }

    }
);
