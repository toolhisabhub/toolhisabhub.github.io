
/* =========================================
   TOOLHISABHUB - ELECTRICITY BILL ESTIMATOR
========================================= */


// 1. SELECT HTML ELEMENTS

const electricityForm =
    document.getElementById("electricityForm");

const appliancesContainer =
    document.getElementById("appliancesContainer");

const addApplianceBtn =
    document.getElementById("addApplianceBtn");

const billingDaysInput =
    document.getElementById("billingDays");

const unitRateInput =
    document.getElementById("unitRate");

const fixedChargesInput =
    document.getElementById("fixedCharges");

const billResult =
    document.getElementById("billResult");

const billError =
    document.getElementById("billError");

const applianceTableBody =
    document.getElementById("applianceTableBody");


// 2. INITIAL APPLIANCE DATA

const defaultAppliances = [
    {
        name: "AC",
        watts: 1500,
        quantity: 1,
        hours: 6
    },
    {
        name: "Ceiling Fan",
        watts: 75,
        quantity: 3,
        hours: 10
    },
    {
        name: "LED Bulb",
        watts: 10,
        quantity: 5,
        hours: 6
    },
    {
        name: "Television",
        watts: 100,
        quantity: 1,
        hours: 4
    }
];


// 3. FORMAT CURRENCY

function formatCurrency(amount) {

    return amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

}


// 4. HIDE OLD RESULT

function clearBillResult() {

    billResult.classList.add("d-none");
    billError.textContent = "";

}


// 5. CREATE AN APPLIANCE CARD

function addAppliance(
    name = "",
    watts = 60,
    quantity = 1,
    hours = 4
) {

    // Outer card
    const card = document.createElement("div");
    card.className = "appliance-card";

    // Heading and remove button
    const topRow = document.createElement("div");
    topRow.className =
        "d-flex justify-content-between " +
        "align-items-center mb-3";

    const heading = document.createElement("h3");
    heading.textContent = "Appliance";

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "btn btn-outline-danger btn-sm";
    removeBtn.textContent = "Remove";

    topRow.appendChild(heading);
    topRow.appendChild(removeBtn);
    card.appendChild(topRow);


    // Form row
    const row = document.createElement("div");
    row.className = "row g-3";


    // Helper function to create inputs
    function createField(labelText, className, value, min, max) {

        const col = document.createElement("div");

        col.className = className === "appliance-name"
            ? "col-12"
            : "col-12 col-sm-4";

        const label = document.createElement("label");
        label.className = "form-label";
        label.textContent = labelText;

        const input = document.createElement("input");

        input.className = "form-control " + className;

        input.type =
            className === "appliance-name"
            ? "text"
            : "number";

        input.value = value;

        input.required = true;

        if (input.type === "number") {
            input.min = min;
            input.step =
                className === "appliance-quantity"
                ? "1"
                : "any";

            if (max !== null) {
                input.max = max;
            }
        }

        col.appendChild(label);
        col.appendChild(input);

        row.appendChild(col);

        return input;
    }


    // Four input fields
    createField(
        "Appliance Name",
        "appliance-name",
        name,
        null,
        null
    );

    createField(
        "Power (Watts)",
        "appliance-watts",
        watts,
        0,
        null
    );

    createField(
        "Quantity",
        "appliance-quantity",
        quantity,
        1,
        null
    );

    createField(
        "Usage (Hours / Day)",
        "appliance-hours",
        hours,
        0,
        24
    );

    card.appendChild(row);


    // Remove this card
    removeBtn.addEventListener("click", function() {

        // At least one appliance is required
        if (appliancesContainer.children.length <= 1) {

            billError.textContent =
                "At least one appliance is required.";

            return;

        }

        card.remove();

        clearBillResult();

    });


    // Hide old result when inputs change
    card.addEventListener("input", clearBillResult);


    // Add card to HTML
    appliancesContainer.appendChild(card);

    clearBillResult();

}


// 6. ADD DEFAULT APPLIANCES

defaultAppliances.forEach(function(appliance) {

    addAppliance(
        appliance.name,
        appliance.watts,
        appliance.quantity,
        appliance.hours
    );

});


// 7. ADD NEW APPLIANCE BUTTON

addApplianceBtn.addEventListener("click", function() {

    addAppliance("", 60, 1, 4);

});


// 8. CALCULATE ONE APPLIANCE'S UNITS

function calculateUnits(watts, quantity, hours, days) {

    // 1 electricity unit = 1 kWh
    return (watts * quantity * hours * days) / 1000;

}


// 9. CALCULATE BUTTON / FORM SUBMIT

electricityForm.addEventListener("submit", function(event) {

    event.preventDefault();

    clearBillResult();

    applianceTableBody.innerHTML = "";


    // Read billing values
    const rawDays = billingDaysInput.value.trim();
    const rawRate = unitRateInput.value.trim();
    const rawFixed = fixedChargesInput.value.trim();

    const days = Number(rawDays);
    const rate = Number(rawRate);
    const fixed = Number(rawFixed);


    // Validate billing values
    if (
        rawDays === "" ||
        rawRate === "" ||
        rawFixed === "" ||
        !Number.isInteger(days) ||
        days < 1 ||
        days > 31 ||
        !Number.isFinite(rate) ||
        rate < 0 ||
        !Number.isFinite(fixed) ||
        fixed < 0
    ) {

        billError.textContent =
            "Enter valid billing days, unit rate " +
            "and fixed charges.";

        return;

    }


    // Select all appliance cards
    const cards =
        appliancesContainer.querySelectorAll(
            ".appliance-card"
        );

    let totalUnits = 0;

    const applianceData = [];


    // Calculate every appliance
    for (const card of cards) {

        const nameInput =
            card.querySelector(".appliance-name");

        const wattsInput =
            card.querySelector(".appliance-watts");

        const quantityInput =
            card.querySelector(".appliance-quantity");

        const hoursInput =
            card.querySelector(".appliance-hours");


        // Read values
        const name = nameInput.value.trim();

        const rawWatts = wattsInput.value.trim();
        const rawQuantity = quantityInput.value.trim();
        const rawHours = hoursInput.value.trim();

        const watts = Number(rawWatts);
        const quantity = Number(rawQuantity);
        const hours = Number(rawHours);


        // Validate appliance
        if (
            name === "" ||
            rawWatts === "" ||
            rawQuantity === "" ||
            rawHours === "" ||
            !Number.isFinite(watts) ||
            watts < 0 ||
            !Number.isInteger(quantity) ||
            quantity < 1 ||
            !Number.isFinite(hours) ||
            hours < 0 ||
            hours > 24
        ) {

            billError.textContent =
                "Check appliance details. Use positive " +
                "quantity and hours between 0 and 24.";

            return;

        }


        // Calculate monthly units
        const units = calculateUnits(
            watts,
            quantity,
            hours,
            days
        );


        // Store for result table
        applianceData.push({
            name: name,
            units: units
        });

        totalUnits += units;

    }


    // 10. CALCULATE ESTIMATED BILL

    const energyCharges = totalUnits * rate;

    const totalBill = energyCharges + fixed;


    // Display summary
    document.getElementById("totalUnits").textContent =
        totalUnits.toFixed(2) + " kWh";

    document.getElementById("energyCharges").textContent =
        formatCurrency(energyCharges);

    document.getElementById("displayFixedCharges").textContent =
        formatCurrency(fixed);

    document.getElementById("totalBill").textContent =
        formatCurrency(totalBill);


    // 11. GENERATE APPLIANCE TABLE

    applianceData.forEach(function(item) {

        const tr = document.createElement("tr");

        const nameCell = document.createElement("td");
        nameCell.textContent = item.name;

        const unitsCell = document.createElement("td");
        unitsCell.textContent =
            item.units.toFixed(2) + " kWh";

        tr.appendChild(nameCell);
        tr.appendChild(unitsCell);

        applianceTableBody.appendChild(tr);

    });


    // Show result
    billResult.classList.remove("d-none");

});


// 12. HIDE RESULT WHEN BILL DETAILS CHANGE

billingDaysInput.addEventListener(
    "input",
    clearBillResult
);

unitRateInput.addEventListener(
    "input",
    clearBillResult
);

fixedChargesInput.addEventListener(
    "input",
    clearBillResult
);
