const db = require('../config/db');

async function getAllJobsWithSkills() {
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

module.exports = { getAllJobsWithSkills };
