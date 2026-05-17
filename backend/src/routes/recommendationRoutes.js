const express = require('express');
const { recommendJobs } = require('../controllers/recommendationController');

const router = express.Router();

router.get('/:userId', recommendJobs);

module.exports = router;
