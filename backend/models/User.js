const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,      // creates a unique index, so duplicates give error code 11000
      lowercase: true,   // stored in lowercase
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      select: false,     // never returned by queries unless asked with .select('+password')
    },
    phone: {
      type: String,
      match: [/^\d{10}$/, 'Phone must be a 10-digit number'],
    },
    role: {
      type: String,
      enum: ['patient', 'doctor', 'admin'],
      default: 'patient',
    },
  },
  { timestamps: true } // adds createdAt and updatedAt
);

module.exports = mongoose.model('User', userSchema);
