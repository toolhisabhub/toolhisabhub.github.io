
/* ============================
   GST CALCULATOR
   ToolHisabHub
============================ */

// 1. Select HTML elements
const gstForm = document.getElementById("gstForm");
const amountInput = document.getElementById("amount");
const gstRateInput = document.getElementById("gstRate");

const gstResult = document.getElementById("gstResult");
const baseAmountText = document.getElementById("baseAmount");
const gstAmountText = document.getElementById("gstAmount");
const totalAmountText = document.getElementById("totalAmount");
const errorText = document.getElementById("errorText");


// 2. Format number as Indian currency
function formatCurrency(amount) {
    return amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR"
    });
}


// 3. Calculate GST
function calculateGST(amount, rate, type) {

    let baseAmount;
    let gstAmount;
    let totalAmount;

    if (type === "exclusive") {

        // GST is added to the base amount
        baseAmount = amount;

        gstAmount = amount * rate / 100;

        totalAmount = baseAmount + gstAmount;

    } else {

        // GST is already included
        totalAmount = amount;

        baseAmount = amount / (1 + rate / 100);

        gstAmount = totalAmount - baseAmount;
    }

    return {
        baseAmount,
        gstAmount,
        totalAmount
    };
}


// 4. Listen for form submission
gstForm.addEventListener("submit", function(event) {

    // Stop page reload
    event.preventDefault();

    // Hide previous result
    gstResult.classList.add("d-none");
    errorText.textContent = "";

    // Read input values
    const amountValue = amountInput.value.trim();
    const amount = Number(amountValue);

    const rate = Number(gstRateInput.value);

    const type = document.querySelector(
        'input[name="gstType"]:checked'
    ).value;

    // Validate amount
    if (
        amountValue === "" ||
        !Number.isFinite(amount) ||
        amount < 0
    ) {
        errorText.textContent =
            "Please enter a valid non-negative amount.";
        return;
    }

    // Perform calculation
    const result = calculateGST(amount, rate, type);

    // Show output
    baseAmountText.textContent =
        formatCurrency(result.baseAmount);

    gstAmountText.textContent =
        formatCurrency(result.gstAmount);

    totalAmountText.textContent =
        formatCurrency(result.totalAmount);

    // Display result box
    gstResult.classList.remove("d-none");
});
