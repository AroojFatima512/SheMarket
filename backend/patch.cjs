const fs = require('fs');
const path = require('path');

const targetPath = path.join(__dirname, 'controllers', 'aiController.js');
const scratchPath = 'C:\\Users\\COMSATS\\.gemini\\antigravity\\brain\\b0743663-55a0-4384-9bd2-cbf0d2c1b413\\scratch\\cascade.js';

let code = fs.readFileSync(targetPath, 'utf8');
const newBlock = fs.readFileSync(scratchPath, 'utf8');

const startStr = "    if (model === 'Gemini AI') {";
const endStr = "    } else {\n       // Standard Nisa Model (Regex)";

const startIndex = code.indexOf(startStr);
const endIndex = code.indexOf(endStr);

if (startIndex !== -1 && endIndex !== -1) {
    const newCode = code.substring(0, startIndex) + newBlock + code.substring(endIndex + 12);
    fs.writeFileSync(targetPath, newCode);
    console.log("Successfully patched aiController.js");
} else {
    console.log("Failed to find start or end index.", startIndex, endIndex);
}
