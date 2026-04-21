const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false
  },
  avatar: {
    type: String,
    default: ''
  },
  dateOfBirth: Date,
  gender: {
    type: String,
    enum: ['male', 'female', 'other', 'prefer_not_to_say']
  },
  height: Number,   // cm
  weight: Number,   // kg
  bloodType: String,
  allergies: [String],
  conditions: [String],
  emergencyContact: {
    name: String,
    phone: String,
    relation: String
  },
  healthGoals: {
    dailySteps: { type: Number, default: 10000 },
    dailyWater: { type: Number, default: 8 },
    dailySleep: { type: Number, default: 8 },
    dailyCalories: { type: Number, default: 2000 },
    weeklyExercise: { type: Number, default: 5 }
  },
  notifications: {
    email: { type: Boolean, default: true },
    medicationReminders: { type: Boolean, default: true },
    appointmentReminders: { type: Boolean, default: true },
    weeklyReport: { type: Boolean, default: true }
  },
  theme: {
    type: String,
    enum: ['dark', 'light'],
    default: 'dark'
  },
  isVerified: { type: Boolean, default: true },
  lastLogin: Date,
  createdAt: { type: Date, default: Date.now }
});

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare passwords
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
