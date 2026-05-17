const express = require('express');
const cors = require('cors');
const session = require('express-session');
require('dotenv').config();

const passport       = require('./config/passport');
const uploadRoutes   = require('./routes/uploadRoutes');
const recommendationRoutes = require('./routes/recommendationRoutes');
const authRoutes     = require('./routes/authRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── CORS ─────────────────────────────────────────────────────────
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
}));

// ── Body parsers ─────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Session (only needed for OAuth redirect flow) ────────────────
app.use(session({
    secret:            process.env.SESSION_SECRET || 'hirewise_session_secret',
    resave:            false,
    saveUninitialized: false,
    cookie:            { secure: false, maxAge: 10 * 60 * 1000 }, // 10 min — just for OAuth handshake
}));

// ── Passport ─────────────────────────────────────────────────────
app.use(passport.initialize());
app.use(passport.session());

// ── Routes ───────────────────────────────────────────────────────
const { initCronJobs, fetchAdzunaJobs } = require('./cron/adzunaJobFetcher');

app.use('/auth',     authRoutes);
app.use('/upload',   uploadRoutes);
app.use('/recommend', recommendationRoutes);
app.use('/feedback', feedbackRoutes);

// Admin route to test cron job manually
app.post('/admin/sync-adzuna', async (req, res) => {
    fetchAdzunaJobs(); // runs asynchronously
    res.json({ message: 'Adzuna sync triggered in background' });
});

app.get('/', (req, res) => res.json({ message: 'Hirewise API is running.' }));

// ── Start ─────────────────────────────────────────────────────────
initCronJobs();

app.listen(PORT, () => {
    console.log(`✅ Hirewise API running on http://localhost:${PORT}`);
});
