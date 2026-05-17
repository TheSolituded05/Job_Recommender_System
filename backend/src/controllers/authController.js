const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const passport = require('../config/passport');
const { findByEmail, createAuthUser, getUser } = require('../models/userModel');

function generateToken(user) {
    return jwt.sign(
        { id: user.user_id, email: user.email, name: user.name },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
    );
}

// ── POST /auth/register ───────────────────────────────────────────
async function register(req, res) {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password)
            return res.status(400).json({ error: 'Name, email and password are required.' });

        const existing = await findByEmail(email);
        if (existing)
            return res.status(409).json({ error: 'An account with this email already exists.' });

        const passwordHash = await bcrypt.hash(password, 12);
        const userId = await createAuthUser({ name, email, passwordHash });

        const token = generateToken({ user_id: userId, email, name });
        res.status(201).json({ token, user: { id: userId, name, email } });

    } catch (err) {
        console.error('Register error:', err);
        res.status(500).json({ error: 'Registration failed. Please try again.' });
    }
}

// ── POST /auth/login ──────────────────────────────────────────────
async function login(req, res) {
    try {
        const { email, password } = req.body;
        if (!email || !password)
            return res.status(400).json({ error: 'Email and password are required.' });

        const user = await findByEmail(email);
        if (!user)
            return res.status(401).json({ error: 'Invalid credentials.' });

        // Allow Google-only accounts (no password_hash)
        if (!user.password_hash)
            return res.status(401).json({ error: 'This account uses Google sign-in.' });

        const valid = await bcrypt.compare(password, user.password_hash);
        if (!valid)
            return res.status(401).json({ error: 'Invalid credentials.' });

        const token = generateToken(user);
        res.json({ token, user: { id: user.user_id, name: user.name, email: user.email, avatar_url: user.avatar_url } });

    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ error: 'Login failed. Please try again.' });
    }
}

// ── GET /auth/me ──────────────────────────────────────────────────
async function getMe(req, res) {
    try {
        const user = await getUser(req.user.id);
        if (!user) return res.status(404).json({ error: 'User not found.' });
        res.json({ id: user.user_id, name: user.name, email: user.email, avatar_url: user.avatar_url });
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch user.' });
    }
}

// ── GET /auth/google/callback (called after OAuth redirect) ───────
function googleCallback(req, res) {
    try {
        const user = req.user;
        const token = generateToken(user);
        // Redirect to frontend with token in URL fragment — frontend picks it up
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
        res.redirect(`${frontendUrl}/auth/callback#token=${token}&name=${encodeURIComponent(user.name)}&email=${encodeURIComponent(user.email || '')}&id=${user.user_id}`);
    } catch (err) {
        console.error('Google callback error:', err);
        res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:5173'}/login?error=oauth_failed`);
    }
}

module.exports = { register, login, getMe, googleCallback };
