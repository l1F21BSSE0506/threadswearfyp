const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
  {
    googleId: { type: String },
    name: { type: String },
    email: { type: String, index: true },
    avatar: { type: String },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    passwordHash: { type: String }, // for admin login
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', UserSchema);