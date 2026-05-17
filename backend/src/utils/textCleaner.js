function cleanText(text) {
    if (!text) return '';
    return text
        .toLowerCase()
        .replace(/[^\w\s.#+]/g, ' ') // Preserve dot(.), hash(#), plus(+) for node.js, c#, c++
        .replace(/\s+/g, ' ')
        .trim();
}

module.exports = { cleanText };
