const cron = require('node-cron');
const axios = require('axios');
const db = require('../config/db');

// The taxonomy defined in Python microservice
const ALLOWED_CATEGORIES = ['javascript', 'python', 'react', 'machine learning', 'node.js', 'sql', 'data science', 'java', 'devops'];

async function fetchAdzunaJobs() {
    console.log('[Adzuna Cron] Starting job data ingestion...');
    const appId = process.env.ADZUNA_APP_ID;
    const appKey = process.env.ADZUNA_APP_KEY;

    if (!appId || !appKey) {
        console.error('[Adzuna Cron] Missing ADZUNA_APP_ID or ADZUNA_APP_KEY in .env. Skipping execution.');
        return;
    }

    try {
        for (const category of ALLOWED_CATEGORIES) {
            console.log(`[Adzuna Cron] Fetching jobs for category: ${category}`);
            // Adzuna API format: http://api.adzuna.com/v1/api/jobs/us/search/1?app_id={appId}&app_key={appKey}&what={category}
            const url = `http://api.adzuna.com/v1/api/jobs/us/search/1?app_id=${appId}&app_key=${appKey}&what=${encodeURIComponent(category)}&results_per_page=20`;
            
            const response = await axios.get(url);
            const results = response.data.results || [];

            for (const job of results) {
                // Ensure no NULL title or description
                if (!job.title || !job.description) continue;

                const externalId = job.id.toString();
                const title = job.title;
                const company = job.company?.display_name || 'Unknown';
                const location = job.location?.display_name || 'Remote';
                const description = job.description;
                const salaryMin = job.salary_min || null;
                const salaryMax = job.salary_max || null;

                // 1. Insert Job into DB
                const [insertResult] = await db.execute(`
                    INSERT IGNORE INTO Jobs (external_id, title, company, location, description, salary_min, salary_max, category, source)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                `, [externalId, title, company, location, description, salaryMin, salaryMax, category, 'adzuna']);

                // If it was newly inserted (insertId > 0) OR we know the job was added, we send to Python microservice
                // INSERT IGNORE returns insertId = 0 if it was ignored (duplicate).
                if (insertResult.insertId) {
                    const jobId = insertResult.insertId;
                    await extractAndSaveSkills(jobId, description);
                }
            }
        }
        console.log('[Adzuna Cron] Finished job data ingestion successfully.');
    } catch (error) {
        console.error('[Adzuna Cron] Error fetching Adzuna jobs:', error.message);
        // Implement retry logic or alert here based on requirements
    }
}

async function extractAndSaveSkills(jobId, description) {
    try {
        const pyServiceUrl = process.env.PYTHON_SERVICE_URL || 'http://localhost:8000';
        const response = await axios.post(`${pyServiceUrl}/extract-skills`, { description });
        const skills = response.data.skills || [];

        for (const skillName of skills) {
            // 1. Ensure skill exists in Skills table
            const [skillRows] = await db.execute('SELECT skill_id FROM Skills WHERE skill_name = ?', [skillName]);
            let skillId;
            if (skillRows.length > 0) {
                skillId = skillRows[0].skill_id;
            } else {
                const [res] = await db.execute('INSERT IGNORE INTO Skills (skill_name) VALUES (?)', [skillName]);
                skillId = res.insertId;
            }

            // 2. Link to Job_Skills
            if (skillId) {
                await db.execute('INSERT IGNORE INTO Job_Skills (job_id, skill_id) VALUES (?, ?)', [jobId, skillId]);
            }
        }
    } catch (error) {
        console.error(`[Adzuna Cron] Failed to extract skills for job ${jobId}. Error: ${error.message}`);
        // Python microservice might be unreachable. Could queue it here.
    }
}

// Schedule the task to run every 24 hours at midnight
function initCronJobs() {
    cron.schedule('0 0 * * *', () => {
        fetchAdzunaJobs();
    });
    console.log('[Cron] Adzuna job fetcher scheduled to run every 24 hours.');
}

module.exports = { initCronJobs, fetchAdzunaJobs };
