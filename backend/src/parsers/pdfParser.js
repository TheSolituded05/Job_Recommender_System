const { PDFParse } = require('pdf-parse');

// pdf-parse v2 uses PDFParse class — NOT the old pdf(buffer) function from v1
async function parsePdf(buffer) {
    const parser = new PDFParse({ data: buffer });
    const result = await parser.getText();
    return result.text;
}

module.exports = { parsePdf };
