
/* ==========================================
   TOOLHISABHUB - RENT AGREEMENT PLANNER
========================================== */


// 1. SELECT HTML ELEMENTS

const agreementForm =
    document.getElementById("agreementForm");

const landlordInput =
    document.getElementById("landlordName");

const tenantInput =
    document.getElementById("tenantName");

const addressInput =
    document.getElementById("propertyAddress");

const rentInput =
    document.getElementById("monthlyRent");

const depositInput =
    document.getElementById("securityDeposit");

const startDateInput =
    document.getElementById("startDate");

const durationInput =
    document.getElementById("durationMonths");

const increaseInput =
    document.getElementById("rentIncrease");

const noticeInput =
    document.getElementById("noticePeriod");

const agreementResult =
    document.getElementById("agreementResult");

const agreementError =
    document.getElementById("agreementError");

const copyAgreementBtn =
    document.getElementById("copyAgreementBtn");

const printAgreementBtn =
    document.getElementById("printAgreementBtn");

const copyStatus =
    document.getElementById("copyStatus");


// 2. STORE LATEST SUMMARY

let latestAgreement = null;


// 3. FORMAT INDIAN CURRENCY

function formatCurrency(amount) {

    return amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

}


// 4. FORMAT A DATE

function formatDate(date) {

    return date.toLocaleDateString(
        "en-IN",
        {
            day: "2-digit",
            month: "short",
            year: "numeric",
            timeZone: "UTC"
        }
    );

}


// 5. READ DATE SAFELY

function parseDate(value) {

    const parts = value.split("-").map(Number);

    if (parts.length !== 3) {
        return null;
    }

    const [year, month, day] = parts;

    if (
        !Number.isInteger(year) ||
        !Number.isInteger(month) ||
        !Number.isInteger(day) ||
        year < 1900 ||
        year > 9999 ||
        month < 1 ||
        month > 12 ||
        day < 1 ||
        day > 31
    ) {
        return null;
    }

    const date = new Date(
        Date.UTC(year, month - 1, day)
    );

    if (
        date.getUTCFullYear() !== year ||
        date.getUTCMonth() !== month - 1 ||
        date.getUTCDate() !== day
    ) {
        return null;
    }

    return date;

}


// 6. CALCULATE AGREEMENT END DATE

function calculateEndDate(startDate, duration) {

    // Start date uses UTC to avoid time-zone shifts
    const originalYear =
        startDate.getUTCFullYear();

    const originalMonth =
        startDate.getUTCMonth();

    const originalDay =
        startDate.getUTCDate();

    // First day of target month
    const target = new Date(
        Date.UTC(
            originalYear,
            originalMonth + duration,
            1
        )
    );

    // Last valid day in target month
    const lastDay = new Date(
        Date.UTC(
            target.getUTCFullYear(),
            target.getUTCMonth() + 1,
            0
        )
    ).getUTCDate();

    // Clamp dates such as 31st
    target.setUTCDate(
        Math.min(originalDay, lastDay)
    );

    // End on the preceding day
    target.setUTCDate(
        target.getUTCDate() - 1
    );

    return target;

}


// 7. CALCULATE PLANNING SUMMARY

function createAgreementSummary(
    landlord,
    tenant,
    address,
    rent,
    deposit,
    startDate,
    duration,
    increase,
    notice
) {

    const endDate = calculateEndDate(
        startDate,
        duration
    );

    // Fixed-rent estimate for the period
    const totalRent = rent * duration;

    return {
        landlord,
        tenant,
        address,
        rent,
        deposit,
        startDate,
        endDate,
        duration,
        increase,
        notice,
        totalRent
    };

}


// 8. CLEAR OLD RESULT

function clearAgreementResult() {

    agreementResult.classList.add("d-none");

    agreementError.textContent = "";

    copyStatus.textContent = "";

    latestAgreement = null;

}


// 9. CLEAR RESULT WHEN INPUTS CHANGE

const agreementInputs = [
    landlordInput,
    tenantInput,
    addressInput,
    rentInput,
    depositInput,
    startDateInput,
    durationInput,
    increaseInput,
    noticeInput
];

agreementInputs.forEach(function(input) {

    input.addEventListener(
        "input",
        clearAgreementResult
    );

    input.addEventListener(
        "change",
        clearAgreementResult
    );

});


// 10. HANDLE FORM SUBMISSION

agreementForm.addEventListener(
    "submit",
    function(event) {

        event.preventDefault();

        clearAgreementResult();


        // Read text fields
        const landlord =
            landlordInput.value.trim();

        const tenant =
            tenantInput.value.trim();

        const address =
            addressInput.value.trim();


        // Read numeric fields
        const numericInputs = [
            rentInput,
            depositInput,
            durationInput,
            increaseInput,
            noticeInput
        ];

        const invalid = numericInputs.some(
            function(input) {

                const raw = input.value.trim();

                const value = Number(raw);

                return raw === "" ||
                       !Number.isFinite(value) ||
                       value < 0;

            }
        );

        if (
            landlord === "" ||
            tenant === "" ||
            address === "" ||
            invalid
        ) {

            agreementError.textContent =
                "Please complete all fields " +
                "with valid values.";

            return;

        }


        const rent = Number(rentInput.value);

        const deposit =
            Number(depositInput.value);

        const duration =
            Number(durationInput.value);

        const increase =
            Number(increaseInput.value);

        const notice =
            Number(noticeInput.value);

        const startDate =
            parseDate(startDateInput.value);


        // Validate values
        if (
            !startDate ||
            !Number.isInteger(duration) ||
            duration < 1 ||
            duration > 120 ||
            increase > 100 ||
            !Number.isInteger(notice) ||
            notice > 120
        ) {

            agreementError.textContent =
                "Enter a valid start date, " +
                "duration (1-120 months), " +
                "increase (0-100%) and " +
                "whole-number notice period.";

            return;

        }


        // Generate result
        const result = createAgreementSummary(
            landlord,
            tenant,
            address,
            rent,
            deposit,
            startDate,
            duration,
            increase,
            notice
        );


        // Show landlord and tenant
        document.getElementById(
            "resultLandlord"
        ).textContent = result.landlord;

        document.getElementById(
            "resultTenant"
        ).textContent = result.tenant;

        document.getElementById(
            "resultAddress"
        ).textContent = result.address;


        // Show rent and deposit
        document.getElementById(
            "resultRent"
        ).textContent =
            formatCurrency(result.rent);

        document.getElementById(
            "resultDeposit"
        ).textContent =
            formatCurrency(result.deposit);


        // Show dates
        document.getElementById(
            "resultStartDate"
        ).textContent =
            formatDate(result.startDate);

        document.getElementById(
            "resultEndDate"
        ).textContent =
            formatDate(result.endDate);


        // Show period details
        document.getElementById(
            "resultDuration"
        ).textContent =
            result.duration + " months";

        document.getElementById(
            "resultIncrease"
        ).textContent =
            result.increase + "% annually (proposed)";

        document.getElementById(
            "resultNotice"
        ).textContent =
            result.notice + " months";


        // Show total rent estimate
        document.getElementById(
            "resultTotalRent"
        ).textContent =
            formatCurrency(result.totalRent);


        // Save for copying and printing
        latestAgreement = result;

        agreementResult.classList.remove("d-none");

    }
);


// 11. COPY PLANNING SUMMARY

copyAgreementBtn.addEventListener(
    "click",
    async function() {

        if (!latestAgreement) {
            return;
        }

        const a = latestAgreement;

        const text =
            "ToolHisabHub - Rental Planning Summary\n" +
            "Landlord: " + a.landlord + "\n" +
            "Tenant: " + a.tenant + "\n" +
            "Property: " + a.address + "\n" +
            "Monthly Rent: " +
            formatCurrency(a.rent) + "\n" +
            "Security Deposit: " +
            formatCurrency(a.deposit) + "\n" +
            "Start Date: " +
            formatDate(a.startDate) + "\n" +
            "End Date: " +
            formatDate(a.endDate) + "\n" +
            "Duration: " + a.duration + " months\n" +
            "Proposed Annual Increase: " +
            a.increase + "%\n" +
            "Notice Period: " +
            a.notice + " months\n" +
            "Estimated Total Rent: " +
            formatCurrency(a.totalRent) + "\n" +
            "Note: Planning summary only; not " +
            "a legally executed agreement.";


        try {

            await navigator.clipboard.writeText(text);

            copyStatus.textContent =
                "Summary copied successfully!";

        } catch (error) {

            copyStatus.textContent =
                "Copy failed. Please copy " +
                "the result manually.";

        }

    }
);


// 12. PRINT / SAVE AS PDF

printAgreementBtn.addEventListener(
    "click",
    function() {

        if (!latestAgreement) {
            return;
        }

        // Open browser's print dialog
        window.print();

    }
);
