const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();


router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Validate that all required fields are present
    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username, email, and password are all required.',
      });
    }

    // Check if a user with this email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with that email already exists.',
      });
    }

    // Create the new user — the pre-save hook will hash the password
    const newUser = new User({ username, email, password });
    await newUser.save();

    // Return the new user, explicitly omitting the password field
    const userResponse = {
      _id: newUser._id,
      username: newUser.username,
      email: newUser.email,
      createdAt: newUser.createdAt,
      updatedAt: newUser.updatedAt,
    };

    return res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      user: userResponse,
    });
  } catch (err) {
    // Handle Mongoose validation errors
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(' ') });
    }
    // Handle duplicate key errors (race condition safety net)
    if (err.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'An account with that email or username already exists.',
      });
    }
    console.error('Register error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate that both fields are present
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    // Look up the user by email
    const user = await User.findOne({ email });
    if (!user) {
      // Use a generic message to avoid leaking whether the email exists
      return res.status(400).json({
        success: false,
        message: 'Incorrect email or password.',
      });
    }

    // Compare the incoming password against the stored hash
    const passwordMatches = await user.isCorrectPassword(password);
    if (!passwordMatches) {
      return res.status(400).json({
        success: false,
        message: 'Incorrect email or password.',
      });
    }

    // Sign a JWT with non-sensitive user data
    const payload = {
      userId: user._id,
      username: user.username,
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: '7d',
    });

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

module.exports = router;