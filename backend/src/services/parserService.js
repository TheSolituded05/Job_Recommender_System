const { parsePdf } = require('../parsers/pdfParser');
const { parseDocx } = require('../parsers/docxParser');
const { cleanText } = require('../utils/textCleaner');
const path = require('path');

// Accepts a Buffer and the original filename (for extension detection)
async function extractTextFromFile(buffer, originalName) {
    const ext = path.extname(originalName).toLowerCase();
    let rawText = '';

    if (ext === '.pdf') {
        rawText = await parsePdf(buffer);
    } else if (ext === '.docx') {
        rawText = await parseDocx(buffer);
    } else {
        throw new Error('Unsupported file format. Please upload PDF or DOCX.');
    }

    return cleanText(rawText);
}

module.exports = { extractTextFromFile };
