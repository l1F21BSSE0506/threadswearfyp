const express = require('express');
const passport = require('passport');
const bcrypt = require('bcrypt');
const User = require('../models/User');
const GoogleStrategy = require('passport-google-oauth20').Strategy;

const router = express.Router();

// Configure Google OAuth only if env variables are present
const hasGoogle = !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)
if (hasGoogle) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL || '/auth/google/callback',
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const email = profile.emails && profile.emails[0] ? profile.emails[0].value : undefined;
          let user = await User.findOne({ googleId: profile.id });
          if (!user) {
            user = await User.create({
              googleId: profile.id,
              name: profile.displayName,
              email,
              avatar: profile.photos && profile.photos[0] ? profile.photos[0].value : undefined,
              role: 'user',
            });
          }
          return done(null, user);
        } catch (err) {
          return done(err);
        }
      }
    )
  )
}

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err);
  }
});

// Google OAuth routes
router.get('/google', (req, res, next) => {
  if (!hasGoogle) return res.status(501).json({ message: 'Google OAuth not configured' })
  return passport.authenticate('google', { scope: ['profile', 'email'] })(req, res, next)
});

router.get(
  '/google/callback',
  (req, res, next) => {
    if (!hasGoogle) return res.status(501).json({ message: 'Google OAuth not configured' })
    return passport.authenticate('google', {
      failureRedirect: '/auth/failure',
      session: true,
    })(req, res, next)
  },
  (req, res) => {
    res.redirect(process.env.CLIENT_URL || 'http://localhost:5173')
  }
)

router.get('/failure', (req, res) => {
  res.status(401).json({ message: 'Google authentication failed' });
});

router.get('/me', (req, res) => {
  if (!req.user) return res.status(401).json({ message: 'Not authenticated' });
  res.json({ user: req.user });
});

router.post('/logout', (req, res) => {
  req.logout(() => {
    res.json({ message: 'Logged out' });
  });
});

// Admin login (separate and secure)
router.post('/admin/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Email and password required' });
  try {
    let admin = await User.findOne({ email, role: 'admin' });
    if (!admin) return res.status(401).json({ message: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, admin.passwordHash);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
    req.login(admin, (err) => {
      if (err) return res.status(500).json({ message: 'Login failed' });
      res.json({ message: 'Admin logged in', user: { id: admin.id, email: admin.email, role: admin.role } });
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;