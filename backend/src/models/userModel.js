const db = require('../config/db');

async function createUser(name) {
    const [result] = await db.execute('INSERT INTO Users (name) VALUES (?)', [name]);
    return result.insertId;
}

async function getUser(userId) {
    const [rows] = await db.execute('SELECT * FROM Users WHERE user_id = ?', [userId]);
    return rows[0];
}

async function findByEmail(email) {
    const [rows] = await db.execute('SELECT * FROM Users WHERE email = ?', [email]);
    return rows[0];
}

async function findByGoogleId(googleId) {
    const [rows] = await db.execute('SELECT * FROM Users WHERE google_id = ?', [googleId]);
    return rows[0];
}

async function createAuthUser({ name, email, passwordHash, googleId, avatarUrl }) {
    const [result] = await db.execute(
        'INSERT INTO Users (name, email, password_hash, google_id, avatar_url) VALUES (?, ?, ?, ?, ?)',
        [name, email || null, passwordHash || null, googleId || null, avatarUrl || null]
    );
    return result.insertId;
}

async function linkGoogleId(userId, googleId, avatarUrl) {
    await db.execute(
        'UPDATE Users SET google_id = ?, avatar_url = ? WHERE user_id = ?',
        [googleId, avatarUrl, userId]
    );
}

module.exports = { createUser, getUser, findByEmail, findByGoogleId, createAuthUser, linkGoogleId };
