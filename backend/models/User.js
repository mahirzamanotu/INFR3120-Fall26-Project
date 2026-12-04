// This file describes what a user account looks like in the database.

const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    // The name shown on the site.
    username: { type: String, required: true, trim: true, maxlength: 30 },

    // The email is used to log in, so two accounts cannot share one.
    // "unique" makes MongoDB refuse a second account with the same email.
    email: { type: String, required: true, trim: true, lowercase: true, unique: true, maxlength: 100 },

    // This is NOT the real password. It is a scrambled version (a "hash").
    // The real password is never saved anywhere.
    passwordHash: { type: String, required: true }
  },
  // timestamps adds createdAt and updatedAt dates automatically.
  { timestamps: true }
);

// MongoDB stores users in a collection called "users".
module.exports = mongoose.model('User', userSchema);