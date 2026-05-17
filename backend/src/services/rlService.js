const { getOrCreateSkill, assignSkillToUser, getUserSkills } = require('../models/skillModel');
const { upsertSkillWeight, getUserSkillWeights } = require('../models/feedbackModel');
const db = require('../config/db');

// ── Epsilon-greedy RL weight update ─────────────────────────────
// rating 1-5: ≥4 = reward, ≤2 = penalty, 3 = neutral
const REWARD   =  0.20;   // +weight boost per matched skill
const PENALTY  = -0.12;   // -weight penalty per matched skill
const NEUTRAL  =  0.0;

async function updateWeightsFromFeedback(userId, jobId, rating) {
    // Get skills for the rated job
    const [jobSkills] = await db.execute(
        `SELECT js.skill_id FROM Job_Skills js WHERE js.job_id = ?`,
        [jobId]
    );
    if (!jobSkills.length) return;

    // Determine delta
    let delta = NEUTRAL;
    if (rating >= 4) delta = REWARD;
    else if (rating <= 2) delta = PENALTY;

    if (delta === 0) return; // neutral — no update

    // Get user's current skill weights
    const currentWeights = await getUserSkillWeights(userId);
    const weightMap = {};
    for (const w of currentWeights) weightMap[w.skill_id] = w.weight;

    // Update each matched skill's weight
    for (const { skill_id } of jobSkills) {
        const current = weightMap[skill_id] ?? 1.0;
        const updated = current + delta;
        await upsertSkillWeight(userId, skill_id, updated);
    }
}

// ── Initialise weights for newly discovered skills (on upload) ───
async function initSkillWeightsForUser(userId, skillNames) {
    for (const skillName of skillNames) {
        const [rows] = await db.execute('SELECT skill_id FROM Skills WHERE skill_name = ?', [skillName]);
        if (rows.length > 0) {
            const skillId = rows[0].skill_id;
            // upsertSkillWeight respects ON DUPLICATE KEY — won't overwrite existing weight
            await db.execute(
                `INSERT IGNORE INTO User_Skill_Weights (user_id, skill_id, weight, upload_count)
                 VALUES (?, ?, 1.0, 1)`,
                [userId, skillId]
            );
            // Bump upload_count if already exists
            await db.execute(
                `UPDATE User_Skill_Weights SET upload_count = upload_count + 1
                 WHERE user_id = ? AND skill_id = ?`,
                [userId, skillId]
            );
        }
    }
}

module.exports = { updateWeightsFromFeedback, initSkillWeightsForUser };
