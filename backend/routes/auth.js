// This file handles creating accounts and logging in.
// POST /api/auth/register  creates a new account
// POST /api/auth/login     checks the email and password

const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const User = require('../models/User');
const { validateRegister, validateLogin } = require('../utils/validateUser');

const router = express.Router();

// makeToken creates a login token (a JWT) for a user.
// The token holds the user's id, name and email, and is signed with our secret.
// It expires after 1 day, so the user has to log in again after that.
function makeToken(user) {
  return jwt.sign(
    { id: user._id, username: user.username, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );
}

// sendLoginResponse sends back the token and the safe user details.
// The password hash is never sent back.
function sendLoginResponse(res, status, user) {
  res.status(status).json({
    token: makeToken(user),
    user: { id: user._id, username: user.username, email: user.email }
  });
}

// Register a new account.
router.post('/register', async (req, res, next) => {
  const { values, errors, isValid } = validateRegister(req.body);

  // 400 means the data sent was not valid.
  if (!isValid) {
    return res.status(400).json({ message: 'Please fix the highlighted fields.', errors });
  }

  try {
    // Two accounts cannot use the same email.
    // 409 is the status code for "this already exists".
    const existing = await User.findOne({ email: values.email });
    if (existing) {
      return res.status(409).json({
        message: 'An account with this email already exists.',
        errors: { email: 'This email is already registered.' }
      });
    }

    // bcrypt.hash scrambles the password so it can be saved safely.
    // The 10 is how much work the scrambling takes. More work is harder to crack.
    const passwordHash = await bcrypt.hash(values.password, 10);

    const user = await User.create({ username: values.username, email: values.email, passwordHash });

    // 201 means "created". The user is logged in straight away.
    sendLoginResponse(res, 201, user);
  } catch (err) {
    next(err);
  }
});

// Log in to an existing account.
router.post('/login', async (req, res, next) => {
  const { values, errors, isValid } = validateLogin(req.body);

  if (!isValid) {
    return res.status(400).json({ message: 'Please fill in both fields.', errors });
  }

  try {
    const user = await User.findOne({ email: values.email });

    // bcrypt.compare scrambles the typed password the same way
    // and checks if it matches the saved hash.
    const passwordMatches = user && (await bcrypt.compare(values.password, user.passwordHash));

    // The same message is used for a wrong email or a wrong password,
    // so nobody can find out which emails have accounts.
    if (!passwordMatches) {
      return res.status(401).json({ message: 'Incorrect email or password.' });
    }

    sendLoginResponse(res, 200, user);
  } catch (err) {
    next(err);
  }
});

module.exports = router;