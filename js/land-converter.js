
/* ==========================================
   TOOLHISABHUB - LAND AREA CONVERTER
========================================== */


// 1. SELECT HTML ELEMENTS

const landForm =
    document.getElementById("landForm");

const landAreaInput =
    document.getElementById("landArea");

const fromUnitInput =
    document.getElementById("fromUnit");

const toUnitInput =
    document.getElementById("toUnit");

const regionalSettings =
    document.getElementById("regionalSettings");

const kathaGroup =
    document.getElementById("kathaGroup");

const bighaGroup =
    document.getElementById("bighaGroup");

const kathaSqftInput =
    document.getElementById("kathaSqft");

const bighaSqftInput =
    document.getElementById("bighaSqft");

const landResult =
    document.getElementById("landResult");

const convertedValue =
    document.getElementById("convertedValue");

const conversionDetail =
    document.getElementById("conversionDetail");

const landError =
    document.getElementById("landError");


// 2. STANDARD UNIT FACTORS
// Each value means square feet per 1 unit.

const standardFactors = {
    sqft: 1,
    gaj: 9,
    sqm: 10.7639104167,
    acre: 43560
};


// 3. SHOW OR HIDE REGIONAL SETTINGS

function updateRegionalSettings() {

    const from = fromUnitInput.value;
    const to = toUnitInput.value;

    const needsKatha =
        from === "katha" || to === "katha";

    const needsBigha =
        from === "bigha" || to === "bigha";

    regionalSettings.classList.toggle(
        "d-none",
        !needsKatha && !needsBigha
    );

    kathaGroup.classList.toggle(
        "d-none",
        !needsKatha
    );

    bighaGroup.classList.toggle(
        "d-none",
        !needsBigha
    );

    // Hide old result when units change
    landResult.classList.add("d-none");
    landError.textContent = "";
}


// 4. GET CONVERSION FACTOR

function getFactor(unit) {

    if (unit === "katha") {

        return Number(kathaSqftInput.value);

    }

    if (unit === "bigha") {

        return Number(bighaSqftInput.value);

    }

    return standardFactors[unit];
}


// 5. CONVERT LAND AREA

function convertLandArea(area, from, to) {

    const fromFactor = getFactor(from);
    const toFactor = getFactor(to);

    // First convert into square feet
    const areaInSqft = area * fromFactor;

    // Then convert into target unit
    const result = areaInSqft / toFactor;

    return result;
}


// 6. FORM SUBMIT EVENT

landForm.addEventListener("submit", function(event) {

    event.preventDefault();

    // Clear previous messages
    landResult.classList.add("d-none");
    landError.textContent = "";

    const rawArea = landAreaInput.value.trim();

    const area = Number(rawArea);

    const from = fromUnitInput.value;

    const to = toUnitInput.value;

    // Validate area
    if (
        rawArea === "" ||
        !Number.isFinite(area) ||
        area < 0
    ) {

        landError.textContent =
            "Please enter a valid non-negative area.";

        return;
    }

    // Validate regional measurements
    const selectedUnits = [from, to];

    for (const unit of selectedUnits) {

        if (unit === "katha" || unit === "bigha") {

            const input = unit === "katha"
                ? kathaSqftInput
                : bighaSqftInput;

            const rawValue = input.value.trim();
            const factor = Number(rawValue);

            if (
                rawValue === "" ||
                !Number.isFinite(factor) ||
                factor <= 0
            ) {

                landError.textContent =
                    "Enter a valid local square feet " +
                    "value for " + unit + ".";

                return;
            }
        }
    }

    // Calculate converted area
    const result = convertLandArea(
        area,
        from,
        to
    );

    if (!Number.isFinite(result)) {

        landError.textContent =
            "Unable to convert this value.";

        return;
    }

    // Format number for display
    const formattedResult = result.toLocaleString(
        "en-IN",
        {
            maximumFractionDigits: 6
        }
    );

    // Get readable unit name
    const selectedOption =
        toUnitInput.options[toUnitInput.selectedIndex];

    const unitName = selectedOption.textContent.trim();

    // Show converted value
    convertedValue.textContent =
        formattedResult + " " + unitName;

    // Show conversion description
    conversionDetail.textContent =
        area + " " + from + " = " +
        formattedResult + " " + to;

    landResult.classList.remove("d-none");

});


// 7. LISTEN TO UNIT CHANGES

fromUnitInput.addEventListener(
    "change",
    updateRegionalSettings
);

toUnitInput.addEventListener(
    "change",
    updateRegionalSettings
);


// 8. INITIAL PAGE SETUP

updateRegionalSettings();
