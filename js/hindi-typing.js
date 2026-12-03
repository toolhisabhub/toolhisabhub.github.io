
/* ==========================================
   TOOLHISABHUB - HINDI TYPING TOOLS
========================================== */


// 1. SELECT HTML ELEMENTS

const romanInput =
    document.getElementById("romanInput");

const hindiOutput =
    document.getElementById("hindiOutput");

const hindiKeyboard =
    document.getElementById("hindiKeyboard");

const wordCount =
    document.getElementById("wordCount");

const charCount =
    document.getElementById("charCount");

const copyBtn =
    document.getElementById("copyBtn");

const downloadBtn =
    document.getElementById("downloadBtn");

const clearBtn =
    document.getElementById("clearBtn");

const statusMessage =
    document.getElementById("statusMessage");


// 2. COMMON WORD DICTIONARY
// Easy to extend later.

const commonWords = {

    "namaste": "नमस्ते",
    "namaskar": "नमस्कार",

    "mera": "मेरा",
    "meri": "मेरी",
    "mere": "मेरे",

    "naam": "नाम",
    "aap": "आप",
    "aapka": "आपका",
    "aapki": "आपकी",
    "aapke": "आपके",

    "kaise": "कैसे",
    "kaisi": "कैसी",
    "kaisa": "कैसा",

    "hai": "है",
    "hain": "हैं",
    "hoon": "हूँ",
    "hun": "हूँ",
    "ho": "हो",

    "main": "मैं",
    "mai": "मैं",
    "hum": "हम",
    "ham": "हम",

    "aaj": "आज",
    "kal": "कल",
    "ab": "अब",
    "aur": "और",
    "or": "और",

    "kya": "क्या",
    "kyun": "क्यों",
    "kyu": "क्यों",
    "kab": "कब",
    "kahan": "कहाँ",

    "theek": "ठीक",
    "thik": "ठीक",
    "achha": "अच्छा",
    "accha": "अच्छा",

    "dhanyavaad": "धन्यवाद",
    "shukriya": "शुक्रिया",

    "bhaarat": "भारत",
    "bharat": "भारत",
    "hindi": "हिंदी",

    "dilli": "दिल्ली",
    "delhi": "दिल्ली",
    "bihar": "बिहार",

    "ghar": "घर",
    "paani": "पानी",
    "pani": "पानी",

    "pyaar": "प्यार",
    "pyar": "प्यार",

    "shubh": "शुभ",
    "din": "दिन",
    "subah": "सुबह",

    "ji": "जी",
    "sir": "सर",
    "madam": "मैडम"

};


// 3. DEVANAGARI VOWELS AND MATRAS

const vowels = {

    "aa": ["आ", "ा"],
    "ai": ["ऐ", "ै"],
    "au": ["औ", "ौ"],
    "ee": ["ई", "ी"],
    "ii": ["ई", "ी"],
    "oo": ["ऊ", "ू"],
    "uu": ["ऊ", "ू"],
    "ri": ["ऋ", "ृ"],

    "a": ["अ", ""],
    "i": ["इ", "ि"],
    "u": ["उ", "ु"],
    "e": ["ए", "े"],
    "o": ["ओ", "ो"]

};


// 4. DEVANAGARI CONSONANTS

const consonants = {

    "ksh": "क्ष",
    "gy": "ज्ञ",

    "chh": "छ",

    "kh": "ख",
    "gh": "घ",
    "ch": "च",
    "jh": "झ",

    "th": "थ",
    "dh": "ध",
    "ph": "फ",
    "bh": "भ",

    "sh": "श",
    "ng": "ङ",
    "ny": "ञ",

    "rr": "ड़",

    "k": "क",
    "g": "ग",

    "c": "क",
    "j": "ज",

    "t": "त",
    "d": "द",
    "n": "न",

    "p": "प",
    "b": "ब",
    "m": "म",

    "y": "य",
    "r": "र",
    "l": "ल",
    "v": "व",
    "w": "व",

    "s": "स",
    "h": "ह",
    "f": "फ",
    "z": "ज़",
    "q": "क़",
    "x": "क्स"

};


// 5. LONGEST MATCH FIRST

const tokens = [

    ...Object.keys(consonants),
    ...Object.keys(vowels)

].sort(function(a, b) {

    return b.length - a.length;

});


// 6. CONVERT ONE ROMAN WORD

function transliterateWord(inputWord) {

    const word = inputWord.toLowerCase();

    // Common words get better spellings.
    if (Object.prototype.hasOwnProperty.call(
        commonWords, word
    )) {

        return commonWords[word];

    }

    let output = "";

    let index = 0;

    // True if previous consonant has
    // not yet received an explicit vowel.
    let pendingConsonant = false;

    while (index < word.length) {

        let match = null;

        // Find longest matching phonetic token
        for (const token of tokens) {

            if (word.startsWith(token, index)) {

                match = token;

                break;

            }

        }

        if (!match) {

            // Preserve unknown input.
            output += word[index];

            pendingConsonant = false;

            index++;

            continue;

        }


        // Handle consonant
        if (
            Object.prototype.hasOwnProperty.call(
                consonants, match
            )
        ) {

            // Two consonants without vowel
            // usually form a conjunct.
            if (pendingConsonant) {

                output += "्";

            }

            output += consonants[match];

            pendingConsonant = true;

        }


        // Handle vowel
        else if (
            Object.prototype.hasOwnProperty.call(
                vowels, match
            )
        ) {

            const [letter, matra] =
                vowels[match];

            if (pendingConsonant) {

                // Attach vowel to consonant.
                // "a" is the inherent vowel.
                output += matra;

            } else {

                // Standalone vowel
                output += letter;

            }

            pendingConsonant = false;

        }

        index += match.length;

    }

    // A final consonant is kept with
    // its inherent 'a' in this simple model.
    return output;

}


// 7. CONVERT WHOLE TEXT

function convertToHindi(text) {

    // Convert only Latin alphabet words.
    // Preserve numbers, spaces, punctuation
    // and existing Hindi Unicode characters.

    return text.replace(
        /[A-Za-z]+/g,
        function(word) {

            return transliterateWord(word);

        }
    );

}


// 8. UPDATE CHARACTER AND WORD COUNTS

function updateCounts() {

    const text = hindiOutput.value;

    const trimmed = text.trim();

    const words = trimmed
        ? trimmed.split(/\s+/).length
        : 0;

    // Counts Unicode code points;
    // combining matras may count separately.
    const characters = Array.from(text).length;

    wordCount.textContent = words;

    charCount.textContent = characters;

}


// 9. UPDATE HINDI OUTPUT WHILE TYPING

romanInput.addEventListener(
    "input",
    function() {

        const romanText = romanInput.value;

        hindiOutput.value =
            convertToHindi(romanText);

        updateCounts();

        statusMessage.textContent = "";

    }
);


// 10. ALLOW DIRECT HINDI EDITING

hindiOutput.addEventListener(
    "input",
    function() {

        updateCounts();

        statusMessage.textContent = "";

    }
);


// 11. HINDI KEYBOARD CHARACTERS

const keyboardCharacters = [

    "अ", "आ", "इ", "ई", "उ", "ऊ",
    "ए", "ऐ", "ओ", "औ", "ऋ",

    "क", "ख", "ग", "घ", "ङ",
    "च", "छ", "ज", "झ", "ञ",

    "ट", "ठ", "ड", "ढ", "ण",
    "त", "थ", "द", "ध", "न",

    "प", "फ", "ब", "भ", "म",

    "य", "र", "ल", "व",
    "श", "ष", "स", "ह",

    "ा", "ि", "ी", "ु", "ू",
    "ृ", "े", "ै", "ो", "ौ",

    "ं", "ँ", "ः", "्", "़",
    "।", "॥", " "

];


// 12. INSERT A CHARACTER AT CURSOR

function insertAtCursor(character) {

    const start =
        hindiOutput.selectionStart;

    const end =
        hindiOutput.selectionEnd;

    const currentText =
        hindiOutput.value;

    const newText =
        currentText.slice(0, start) +
        character +
        currentText.slice(end);

    // Respect output length limit.
    if (newText.length > 20000) {

        statusMessage.textContent =
            "Maximum Hindi text length reached.";

        return;

    }

    hindiOutput.value = newText;

    const newPosition =
        start + character.length;

    hindiOutput.focus();

    hindiOutput.setSelectionRange(
        newPosition,
        newPosition
    );

    updateCounts();

}


// 13. CREATE HINDI KEYBOARD

function createKeyboard() {

    keyboardCharacters.forEach(
        function(character) {

            const button =
                document.createElement("button");

            button.type = "button";

            button.className = "hindi-key";

            button.textContent =
                character === " "
                    ? "Space"
                    : character;

            button.setAttribute(
                "aria-label",
                character === " "
                    ? "Insert space"
                    : "Insert " + character
            );

            // Keep cursor position when
            // clicking keys on desktop.
            button.addEventListener(
                "mousedown",
                function(event) {
                    event.preventDefault();
                }
            );

            button.addEventListener(
                "click",
                function() {

                    insertAtCursor(character);

                }
            );

            hindiKeyboard.appendChild(button);

        }
    );

}


// 14. COPY HINDI TEXT

copyBtn.addEventListener(
    "click",
    async function() {

        const text = hindiOutput.value;

        if (!text.trim()) {

            statusMessage.textContent =
                "Please type some Hindi text first.";

            return;

        }

        try {

            await navigator.clipboard.writeText(
                text
            );

            statusMessage.textContent =
                "Hindi text copied successfully.";

        } catch (error) {

            // Clipboard API requires permission
            // and may not work on some browsers.
            hindiOutput.focus();

            hindiOutput.select();

            statusMessage.textContent =
                "Text selected. Press Ctrl+C " +
                "(or Copy on mobile).";

        }

    }
);


// 15. DOWNLOAD HINDI TEXT FILE

downloadBtn.addEventListener(
    "click",
    function() {

        const text = hindiOutput.value;

        if (!text.trim()) {

            statusMessage.textContent =
                "Nothing to download.";

            return;

        }

        const blob = new Blob(
            [text],
            {
                type: "text/plain;charset=utf-8"
            }
        );

        const url =
            URL.createObjectURL(blob);

        const link =
            document.createElement("a");

        link.href = url;

        link.download =
            "ToolHisabHub-Hindi-Text.txt";

        document.body.appendChild(link);

        link.click();

        link.remove();

        setTimeout(function() {

            URL.revokeObjectURL(url);

        }, 60000);

        statusMessage.textContent =
            "Text download requested.";

    }
);


// 16. CLEAR ALL TEXT

clearBtn.addEventListener(
    "click",
    function() {

        romanInput.value = "";

        hindiOutput.value = "";

        statusMessage.textContent =
            "All text cleared.";

        updateCounts();

        romanInput.focus();

    }
);


// 17. INITIALIZE

createKeyboard();

updateCounts();
