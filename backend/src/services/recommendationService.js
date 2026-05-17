const { getUserSkills } = require('../models/skillModel');
const { getUserSkillWeights } = require('../models/feedbackModel');
const db = require('../config/db');

async function getAllJobsWithSkillsAndAdzunaData() {
    const [jobs] = await db.execute('SELECT * FROM Jobs');
    
    const [jobSkills] = await db.execute(`
        SELECT js.job_id, s.skill_name 
        FROM Job_Skills js
        JOIN Skills s ON js.skill_id = s.skill_id
    `);

    // Grouping the queried skills to their respective jobs
    const jobsWithSkills = jobs.map(job => {
        const skills = jobSkills
            .filter(js => js.job_id === job.job_id)
            .map(js => js.skill_name);
        return { ...job, skills };
    });

    return jobsWithSkills;
}


const axios = require('axios');

async function getRecommendations(userId) {
    // 1. Fetch user skills
    const userSkillsData = await getUserSkills(userId);
    const userSkills = userSkillsData.map(s => s.skill_name);

    if (userSkills.length === 0) {
        return { candidate_skills: [], recommendations: [] };
    }

    // 2. Fetch RL weight map  { skill_name → weight }
    const weightRows = await getUserSkillWeights(userId);
    const weightMap = {};
    for (const w of weightRows) weightMap[w.skill_name] = w.weight;

    // 3. Fetch jobs with their skills
    const jobs = await getAllJobsWithSkillsAndAdzunaData();

    // 4. Send everything to Python microservice to do the heavy lifting
    try {
        const pyServiceUrl = process.env.PYTHON_SERVICE_URL || 'http://localhost:8000';
        const response = await axios.post(`${pyServiceUrl}/score-jobs`, {
            candidate_skills: userSkills,
            jobs: jobs.map(j => ({
                job_id: j.job_id,
                title: j.title,
                company: j.company || 'Unknown',
                location: j.location || 'Remote',
                description: j.description,
                skills: j.skills || []
            })),
            weight_map: weightMap
        });

        // The Python microservice returns the exact required format
        return response.data;
    } catch (error) {
        console.error('Failed to get recommendations from Python service:', error.message);
        return { candidate_skills: userSkills, recommendations: [] };
    }
}

module.exports = { getRecommendations };
