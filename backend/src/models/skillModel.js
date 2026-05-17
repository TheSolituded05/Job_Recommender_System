const db = require('../config/db');

async function getOrCreateSkill(skillName) {
    // Check if skill already exists
    const [rows] = await db.execute('SELECT skill_id FROM Skills WHERE skill_name = ?', [skillName]);
    if (rows.length > 0) {
        return rows[0].skill_id;
    }
    // Create new skill if it doesn't exist
    const [result] = await db.execute('INSERT INTO Skills (skill_name) VALUES (?)', [skillName]);
    return result.insertId;
}

async function assignSkillToUser(userId, skillId) {
    try {
        await db.execute('INSERT IGNORE INTO User_Skills (user_id, skill_id) VALUES (?, ?)', [userId, skillId]);
    } catch (error) {
        console.error('Error assigning skill to user:', error);
    }
}

async function getUserSkills(userId) {
    const [rows] = await db.execute(`
        SELECT s.skill_id, s.skill_name 
        FROM Skills s
        JOIN User_Skills us ON s.skill_id = us.skill_id
        WHERE us.user_id = ?
    `, [userId]);
    return rows;
}

module.exports = { getOrCreateSkill, assignSkillToUser, getUserSkills };
