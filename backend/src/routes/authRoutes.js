const express = require('express');
const passport = require('../config/passport');
const { register, login, getMe, googleCallback } = require('../controllers/authController');
const { verifyToken } = require('../middleware/authMiddleware');

const router = express.Router();

// JWT auth
router.post('/register', register);
router.post('/login',    login);
router.get('/me',        verifyToken, getMe);

// Google OAuth
router.get('/google',
    passport.authenticate('google', { scope: ['profile', 'email'] })
);
router.get('/google/callback',
    passport.authenticate('google', { session: true, failureRedirect: '/login?error=oauth_failed' }),
    googleCallback
);

module.exports = router;
