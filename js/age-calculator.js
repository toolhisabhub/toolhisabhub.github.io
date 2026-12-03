
/* =================================
   AGE CALCULATOR - ToolHisabHub
================================= */

// 1. Find HTML elements
const ageForm = document.getElementById("ageForm");
const dobInput = document.getElementById("dob");
const asOfInput = document.getElementById("asOfDate");

const ageResult = document.getElementById("ageResult");
const resultText = document.getElementById("resultText");
const errorText = document.getElementById("errorText");


// 2. Create local date string: YYYY-MM-DD
function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


// 3. Set today's date automatically
asOfInput.value = formatDate(new Date());


// 4. Calculate completed calendar years/months/days
function calculateAge(birthDate, targetDate) {

    let years = targetDate.getFullYear()
              - birthDate.getFullYear();

    let months = targetDate.getMonth()
               - birthDate.getMonth();

    let days = targetDate.getDate()
             - birthDate.getDate();

    // Borrow days from previous month
    if (days < 0) {
        const previousMonth = new Date(
            targetDate.getFullYear(),
            targetDate.getMonth(),
            0
        );

        days += previousMonth.getDate();
        months--;
    }

    // Borrow one year
    if (months < 0) {
        months += 12;
        years--;
    }

    return { years, months, days };
}


// 5. Listen for form submission
ageForm.addEventListener("submit", function(event) {

    // Prevent page reload
    event.preventDefault();

    // Hide old result and error
    ageResult.classList.add("d-none");
    errorText.textContent = "";

    const dobValue = dobInput.value;
    const asOfValue = asOfInput.value;

    // Validate input
    if (!dobValue || !asOfValue) {
        errorText.textContent =
            "Please select both dates.";
        return;
    }

    if (dobValue > asOfValue) {
        errorText.textContent =
            "Date of birth cannot be after the calculation date.";
        return;
    }

    // Parse YYYY-MM-DD as local calendar date
    function parseDate(value) {
        const [year, month, day] = value
            .split("-")
            .map(Number);

        return new Date(year, month - 1, day);
    }

    const birthDate = parseDate(dobValue);
    const targetDate = parseDate(asOfValue);

    const age = calculateAge(birthDate, targetDate);

    // Display result
    resultText.textContent =
        `${age.years} Years, ${age.months} Months, ${age.days} Days`;

    ageResult.classList.remove("d-none");
});
