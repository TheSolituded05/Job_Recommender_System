const mysql = require('mysql2/promise');
require('dotenv').config();

async function runMigration() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });

    console.log("Connected to DB, running migrations...");

    try {
        // Extend Users table
        await connection.query(`
            ALTER TABLE Users
            ADD COLUMN email VARCHAR(255) UNIQUE,
            ADD COLUMN password_hash VARCHAR(255),
            ADD COLUMN google_id VARCHAR(255),
            ADD COLUMN avatar_url VARCHAR(500),
            ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        `).catch(err => {
            if(err.code !== 'ER_DUP_FIELDNAME') throw err;
            console.log("Users table already altered.");
        });

        // Create Job_Feedback
        await connection.query(`
            CREATE TABLE IF NOT EXISTS Job_Feedback (
                feedback_id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                job_id INT NOT NULL,
                rating TINYINT NOT NULL,
                is_applied BOOLEAN DEFAULT FALSE,
                is_relevant BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                UNIQUE KEY user_job_unique (user_id, job_id),
                FOREIGN KEY (user_id) REFERENCES Users(user_id),
                FOREIGN KEY (job_id) REFERENCES Jobs(job_id)
            )
        `);

        // Create User_Skill_Weights
        await connection.query(`
            CREATE TABLE IF NOT EXISTS User_Skill_Weights (
                user_id INT NOT NULL,
                skill_id INT NOT NULL,
                weight FLOAT DEFAULT 1.0,
                upload_count INT DEFAULT 1,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                PRIMARY KEY (user_id, skill_id),
                FOREIGN KEY (user_id) REFERENCES Users(user_id),
                FOREIGN KEY (skill_id) REFERENCES Skills(skill_id)
            )
        `);

        console.log("Migration successful!");
    } catch (err) {
        console.error("Migration failed:", err);
    } finally {
        await connection.end();
    }
}

runMigration();
