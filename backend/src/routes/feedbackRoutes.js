const express = require('express');
const { submitFeedback } = require('../controllers/feedbackController');
const { verifyToken } = require('../middleware/authMiddleware');

const router = express.Router();

// POST /feedback  — protected, requires JWT
router.post('/', verifyToken, submitFeedback);

module.exports = router;
