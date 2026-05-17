const axios = require('axios');
const FormData = require('form-data');
const { getOrCreateSkill, assignSkillToUser } = require('../models/skillModel');
const { initSkillWeightsForUser } = require('../services/rlService');

async function uploadResume(req, res) {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const fileBuffer   = req.file.buffer;
        const originalName = req.file.originalname;
        const userId       = req.user.id;

        // 1. Forward file to Python microservice for parsing
        const pyServiceUrl = process.env.PYTHON_SERVICE_URL || 'http://localhost:8000';
        
        const form = new FormData();
        form.append('file', fileBuffer, { filename: originalName });

        const pyResponse = await axios.post(`${pyServiceUrl}/parse-resume`, form, {
            headers: {
                ...form.getHeaders()
            }
        });

        const pythonData = pyResponse.data; // { name, email, skills, experience_years }
        const extractedSkills = pythonData.skills || [];

        // 2. Map skills to user (INSERT IGNORE — safe for re-uploads)
        for (const skillName of extractedSkills) {
            const skillId = await getOrCreateSkill(skillName);
            await assignSkillToUser(userId, skillId);
        }

        // 3. Initialise / bump RL weights for new skills
        await initSkillWeightsForUser(userId, extractedSkills);

        res.status(200).json({
            message: 'Resume parsed successfully via Python Microservice',
            user_id: userId,
            extracted_skills: extractedSkills,
            candidate_details: {
                name: pythonData.name,
                email: pythonData.email,
                experience_years: pythonData.experience_years
            }
        });

    } catch (error) {
        console.error('Upload Error:', error.message);
        res.status(500).json({ error: 'Failed to process resume. Please ensure Python microservice is running.' });
    }
}

module.exports = { uploadResume };
