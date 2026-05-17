const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const { findByGoogleId, createAuthUser, findByEmail, linkGoogleId } = require('../models/userModel');

passport.use(new GoogleStrategy({
    clientID:     process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL:  process.env.GOOGLE_CALLBACK_URL || 'http://localhost:3000/auth/google/callback',
}, async (accessToken, refreshToken, profile, done) => {
    try {
        const email = profile.emails?.[0]?.value;
        const name  = profile.displayName;
        const avatar = profile.photos?.[0]?.value;

        // 1. Try find by google_id
        let user = await findByGoogleId(profile.id);
        if (user) return done(null, user);

        // 2. Try find existing account by email and link
        if (email) {
            const existing = await findByEmail(email);
            if (existing) {
                await linkGoogleId(existing.user_id, profile.id, avatar);
                return done(null, { ...existing, google_id: profile.id, avatar_url: avatar });
            }
        }

        // 3. Create new user
        const userId = await createAuthUser({ name, email, googleId: profile.id, avatarUrl: avatar });
        const newUser = { user_id: userId, name, email, google_id: profile.id, avatar_url: avatar };
        return done(null, newUser);

    } catch (err) {
        return done(err, null);
    }
}));

// Minimal serialization (stateless JWT — only needed for OAuth redirect flow)
passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((user, done) => done(null, user));

module.exports = passport;
