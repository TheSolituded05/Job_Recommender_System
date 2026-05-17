const { saveFeedback } = require('../models/feedbackModel');
const { updateWeightsFromFeedback } = require('../services/rlService');

// POST /feedback
async function submitFeedback(req, res) {
    try {
        const userId = req.user.id;
        const { job_id, rating, is_applied, is_relevant } = req.body;

        if (!job_id || !rating || rating < 1 || rating > 5) {
            return res.status(400).json({ error: 'job_id and rating (1-5) are required.' });
        }

        // 1. Persist feedback
        await saveFeedback({
            userId,
            jobId: job_id,
            rating,
            isApplied: is_applied ?? false,
            isRelevant: is_relevant ?? true,
        });

        // 2. RL: update skill weights based on this rating (async — don't block response)
        updateWeightsFromFeedback(userId, job_id, rating).catch(err =>
            console.error('RL weight update error:', err)
        );

        res.json({ message: 'Feedback recorded. Model will improve your future recommendations.' });

    } catch (err) {
        console.error('Feedback error:', err);
        res.status(500).json({ error: 'Failed to save feedback.' });
    }
}

module.exports = { submitFeedback };
