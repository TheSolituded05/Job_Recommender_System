const express = require('express');
const multer  = require('multer');
const { uploadResume } = require('../controllers/uploadController');
const { verifyToken }  = require('../middleware/authMiddleware');

const router = express.Router();

// Use memory storage — files processed in-memory, never written to disk
const upload = multer({ storage: multer.memoryStorage() });

// Protected — must be authenticated
router.post('/', verifyToken, upload.single('resume'), uploadResume);

module.exports = router;
