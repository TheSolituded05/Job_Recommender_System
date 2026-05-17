const PREDEFINED_SKILLS = [
    'javascript', 'node.js', 'react', 'python', 'java', 'c++', 'c#', 'mysql', 
    'mongodb', 'aws', 'docker', 'kubernetes', 'express', 'html', 'css', 
    'typescript', 'sql', 'nosql', 'machine learning', 'data science', 
    'php', 'laravel', 'ruby', 'django', 'spring boot'
];

function extractSkillsFromText(text) {
    const extractedSkills = [];
    const lowerText = text.toLowerCase();
    
    for (const skill of PREDEFINED_SKILLS) {
        // Use lookahead/lookbehind instead of \b — handles skills with special chars
        // like node.js, c++, c# where \b fails on non-word character boundaries
        const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, 'g');
        if (regex.test(lowerText)) {
            extractedSkills.push(skill);
        }
    }
    
    return extractedSkills;
}

module.exports = { extractSkillsFromText, PREDEFINED_SKILLS };
