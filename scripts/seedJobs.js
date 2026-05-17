const db = require('../src/config/db');
require('dotenv').config();

const PREDEFINED_SKILLS = [
    'javascript', 'node.js', 'react', 'python', 'java', 'c++', 'c#', 'mysql', 
    'mongodb', 'aws', 'docker', 'kubernetes', 'express', 'html', 'css', 
    'typescript', 'sql', 'nosql', 'machine learning', 'data science', 
    'php', 'laravel', 'ruby', 'django', 'spring boot'
];

async function seedDatabase() {
    try {
        console.log('Creating tables...');
        
        await db.query(`
            CREATE TABLE IF NOT EXISTS Users (
                user_id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL
            );
        `);

        await db.query(`
            CREATE TABLE IF NOT EXISTS Resumes (
                resume_id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT,
                education TEXT,
                experience TEXT,
                projects TEXT,
                raw_json JSON,
                FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
            );
        `);

        await db.query(`
            CREATE TABLE IF NOT EXISTS Skills (
                skill_id INT AUTO_INCREMENT PRIMARY KEY,
                skill_name VARCHAR(100) UNIQUE NOT NULL
            );
        `);

        await db.query(`
            CREATE TABLE IF NOT EXISTS User_Skills (
                user_id INT,
                skill_id INT,
                PRIMARY KEY (user_id, skill_id),
                FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE,
                FOREIGN KEY (skill_id) REFERENCES Skills(skill_id) ON DELETE CASCADE
            );
        `);

        await db.query(`
            CREATE TABLE IF NOT EXISTS Jobs (
                job_id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                description TEXT
            );
        `);

        await db.query(`
            CREATE TABLE IF NOT EXISTS Job_Skills (
                job_id INT,
                skill_id INT,
                PRIMARY KEY (job_id, skill_id),
                FOREIGN KEY (job_id) REFERENCES Jobs(job_id) ON DELETE CASCADE,
                FOREIGN KEY (skill_id) REFERENCES Skills(skill_id) ON DELETE CASCADE
            );
        `);

        console.log('Tables created. Seeding data...');

        // Seed skills
        for (const skill of PREDEFINED_SKILLS) {
            await db.query('INSERT IGNORE INTO Skills (skill_name) VALUES (?)', [skill]);
        }

        // Fetch skill IDs
        const [skillsRows] = await db.query('SELECT * FROM Skills');
        const skillMap = {};
        skillsRows.forEach(row => {
            skillMap[row.skill_name] = row.skill_id;
        });

        // Seed jobs
        const jobs = [
            { title: 'Frontend Developer', desc: 'React and JS expert needed', reqSkills: ['javascript', 'react', 'html', 'css'] },
            { title: 'Backend Node Engineer', desc: 'Build scalable APIs', reqSkills: ['javascript', 'node.js', 'express', 'mysql', 'docker'] },
            { title: 'Data Scientist', desc: 'Analyze data', reqSkills: ['python', 'machine learning', 'data science', 'sql'] },
            { title: 'Fullstack Dev', desc: 'MERN stack', reqSkills: ['javascript', 'node.js', 'react', 'mongodb', 'express'] },
            { title: 'DevOps Engineer', desc: 'Manage infra', reqSkills: ['aws', 'docker', 'kubernetes', 'python'] },
        ];

        for (const job of jobs) {
            const [jobResult] = await db.query('INSERT INTO Jobs (title, description) VALUES (?, ?)', [job.title, job.desc]);
            const jobId = jobResult.insertId;

            for (const skill of job.reqSkills) {
                const skillId = skillMap[skill];
                if (skillId) {
                    await db.query('INSERT IGNORE INTO Job_Skills (job_id, skill_id) VALUES (?, ?)', [jobId, skillId]);
                }
            }
        }

        console.log('Database seeded successfully!');
        process.exit(0);

    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
}

seedDatabase();
