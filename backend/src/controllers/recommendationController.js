const { getRecommendations } = require('../services/recommendationService');

async function recommendJobs(req, res) {
    try {
        const userId = req.params.userId;
        
        if (!userId) {
            return res.status(400).json({ error: 'User ID is required' });
        }

        const recommendationData = await getRecommendations(userId);
        
        res.status(200).json({
            user_id: userId,
            ...recommendationData
        });
    } catch (error) {
        console.error('Recommendation Error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
}

module.exports = { recommendJobs };
