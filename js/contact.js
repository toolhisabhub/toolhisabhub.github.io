
/* ==========================================
   TOOLHISABHUB - CONTACT US
========================================== */

// 1. CONFIGURATION
// IMPORTANT: Replace with your real support email.

const CONTACT_EMAIL = "RAHULANAND123SSM@GMAIL.COM";


// 2. SELECT HTML ELEMENTS

const contactForm =
    document.getElementById("contactForm");

const contactStatus =
    document.getElementById("contactStatus");

const supportEmailLink =
    document.getElementById("supportEmailLink");


// 3. VALIDATE EMAIL CONFIGURATION

function hasValidSupportEmail() {

    return (
        CONTACT_EMAIL !== "YOUR_EMAIL@example.com" &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(CONTACT_EMAIL)
    );

}


// 4. DISPLAY SUPPORT EMAIL

if (hasValidSupportEmail()) {

    supportEmailLink.textContent = CONTACT_EMAIL;

    supportEmailLink.href =
        "mailto:" + CONTACT_EMAIL;

} else {

    supportEmailLink.textContent =
        "Support email will be available soon";

    supportEmailLink.removeAttribute("href");

}


// 5. HANDLE CONTACT FORM

contactForm.addEventListener(
    "submit",
    function(event) {

        event.preventDefault();

        // Check email configuration
        if (!hasValidSupportEmail()) {

            contactStatus.textContent =
                "The contact email is not configured yet.";

            return;

        }


        // Read visitor inputs
        const name =
            document.getElementById(
                "contactName"
            ).value.trim();

        const email =
            document.getElementById(
                "contactEmail"
            ).value.trim();

        const subject =
            document.getElementById(
                "contactSubject"
            ).value;

        const message =
            document.getElementById(
                "contactMessage"
            ).value.trim();


        // Validate fields
        if (
            !name ||
            !email ||
            !subject ||
            !message
        ) {

            contactStatus.textContent =
                "Please complete all required fields.";

            return;

        }


        // Email subject
        const emailSubject =
            "ToolHisabHub: " + subject;


        // Email body
        const emailBody = [
            "Name: " + name,
            "Email: " + email,
            "Subject: " + subject,
            "",
            "Message:",
            message
        ].join("\n");


        // Build mailto URL
        const mailtoURL =
            "mailto:" + CONTACT_EMAIL +
            "?subject=" +
            encodeURIComponent(emailSubject) +
            "&body=" +
            encodeURIComponent(emailBody);


        // Open the user's email app
        window.location.href = mailtoURL;


        contactStatus.textContent =
            "Your email application should open. " +
            "Please review the message and press Send. " +
            "No message has been sent automatically.";

    }
);
