const mysql = require('mysql2/promise');
require('dotenv').config();

async function runAdzunaMigration() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });

    console.log("Connected to DB, running Adzuna migrations...");

    try {
        // Extend Jobs table
        await connection.query(`
            ALTER TABLE Jobs
            ADD COLUMN external_id VARCHAR(255) UNIQUE,
            ADD COLUMN company VARCHAR(255),
            ADD COLUMN location VARCHAR(255),
            ADD COLUMN salary_min INT,
            ADD COLUMN salary_max INT,
            ADD COLUMN category VARCHAR(100),
            ADD COLUMN source VARCHAR(50) DEFAULT 'system'
        `).catch(err => {
            if(err.code !== 'ER_DUP_FIELDNAME') throw err;
            console.log("Jobs table already has new columns.");
        });

        // Add indexes
        await connection.query(`
            CREATE INDEX idx_skill_id ON Job_Skills(skill_id);
        `).catch(err => {
             // Ignore if index already exists
        });

        console.log("Adzuna Migration successful!");
    } catch (err) {
        console.error("Migration failed:", err);
    } finally {
        await connection.end();
    }
}

runAdzunaMigration();
