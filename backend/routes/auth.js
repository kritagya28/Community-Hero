const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const User = require('../models/User');

const DATA_FILE = path.join(__dirname, '../data.json');

// Helper to read JSON DB fallback
function readDB() {
  if (!fs.existsSync(DATA_FILE)) {
    return {};
  }
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
  } catch (err) {
    console.error("Error reading JSON DB:", err.message);
    return {};
  }
}

// Helper to write JSON DB fallback
function writeDB(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("Error writing JSON DB:", err.message);
  }
}

// POST /api/auth/google-login
router.post('/google-login', async (req, res) => {
  const { email, role } = req.body;
  if (!email) {
    return res.status(400).json({ success: false, message: "Email is required." });
  }

  const resolvedRole = role || 'citizen';
  console.log(`[AUTH] Google login request: email=${email}, role=${resolvedRole}`);

  let user = null;
  const isMongoConnected = mongoose.connection.readyState === 1;

  if (isMongoConnected) {
    try {
      // Search MongoDB for a user with that email
      user = await User.findOne({ email });

      if (user) {
        console.log(`[AUTH] Google Login: found existing MongoDB user for ${email}`);
      } else {
        // If the user does NOT exist, create a new User document in MongoDB
        user = await User.create({
          email,
          password: `google-oauth-passwordless-${Date.now()}`,
          name: email.split('@')[0],
          avatar: '',
          xp: 0,
          level: 1,
          totalXP: 1000,
          verifications: 0,
          totalReports: 0,
          role: resolvedRole
        });
        console.log(`[AUTH] Google Login: created new MongoDB user for ${email}`);
      }
    } catch (err) {
      console.error("[AUTH] MongoDB google-login failed, falling back to JSON:", err.message);
    }
  }

  // Fallback to JSON database if not connected or if DB operation failed
  if (!user) {
    console.log("[AUTH] Running in JSON fallback mode for Google login");
    const db = readDB();
    if (!db.users) {
      db.users = db.user ? [db.user] : [];
    }

    user = db.users.find(u => u.email === email);
    if (!user) {
      user = {
        id: email.split('@')[0],
        name: email.split('@')[0],
        email: email,
        password: `google-oauth-passwordless-${Date.now()}`,
        level: 1,
        xp: 0,
        totalXP: 1000,
        verifications: 0,
        totalReports: 0,
        avatar: '',
        role: resolvedRole
      };
      db.users.push(user);
      db.user = user;
      writeDB(db);
      console.log(`[AUTH] Google Login (JSON): created new user for ${email}`);
    } else {
      console.log(`[AUTH] Google Login (JSON): found existing user for ${email}`);
      db.user = user;
      writeDB(db);
    }
  }

  return res.json({
    success: true,
    token: `mock-google-session-jwt-${user.email}`,
    user
  });
});

module.exports = router;
