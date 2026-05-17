const db = require('../config/db');

// ── Feedback ──────────────────────────────────────────────────────
async function saveFeedback({ userId, jobId, rating, isApplied, isRelevant }) {
    const [result] = await db.execute(
        `INSERT INTO Job_Feedback (user_id, job_id, rating, is_applied, is_relevant)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE rating=VALUES(rating), is_applied=VALUES(is_applied), updated_at=NOW()`,
        [userId, jobId, rating, isApplied ? 1 : 0, isRelevant ? 1 : 0]
    );
    return result;
}

async function getUserFeedback(userId) {
    const [rows] = await db.execute(
        `SELECT jf.*, j.title, j.description
         FROM Job_Feedback jf
         JOIN Jobs j ON jf.job_id = j.job_id
         WHERE jf.user_id = ?
         ORDER BY jf.created_at DESC`,
        [userId]
    );
    return rows;
}

// ── Skill Weights (RL state) ──────────────────────────────────────
async function getSkillWeight(userId, skillId) {
    const [rows] = await db.execute(
        'SELECT weight FROM User_Skill_Weights WHERE user_id = ? AND skill_id = ?',
        [userId, skillId]
    );
    return rows[0]?.weight ?? 1.0;
}

async function upsertSkillWeight(userId, skillId, newWeight, uploadCount = null) {
    const safeWeight = Math.max(0.1, Math.min(5.0, newWeight)); // clamp [0.1, 5.0]
    if (uploadCount !== null) {
        await db.execute(
            `INSERT INTO User_Skill_Weights (user_id, skill_id, weight, upload_count)
             VALUES (?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE weight=VALUES(weight), upload_count=VALUES(upload_count)`,
            [userId, skillId, safeWeight, uploadCount]
        );
    } else {
        await db.execute(
            `INSERT INTO User_Skill_Weights (user_id, skill_id, weight)
             VALUES (?, ?, ?)
             ON DUPLICATE KEY UPDATE weight=VALUES(weight)`,
            [userId, skillId, safeWeight]
        );
    }
}

async function getUserSkillWeights(userId) {
    const [rows] = await db.execute(
        `SELECT usw.skill_id, s.skill_name, usw.weight, usw.upload_count
         FROM User_Skill_Weights usw
         JOIN Skills s ON usw.skill_id = s.skill_id
         WHERE usw.user_id = ?`,
        [userId]
    );
    return rows;
}

module.exports = { saveFeedback, getUserFeedback, getSkillWeight, upsertSkillWeight, getUserSkillWeights };
