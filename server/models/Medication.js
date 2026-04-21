const mongoose = require('mongoose');

const medicationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Medication name is required']
  },
  genericName: String,
  dosage: String,
  unit: { type: String, default: 'mg' },
  form: {
    type: String,
    enum: ['tablet', 'capsule', 'liquid', 'injection', 'patch', 'inhaler', 'drops', 'other'],
    default: 'tablet'
  },
  frequency: {
    type: String,
    enum: ['once_daily', 'twice_daily', 'three_times_daily', 'four_times_daily', 'weekly', 'as_needed', 'custom'],
    default: 'once_daily'
  },
  times: [String],                // ['08:00', '20:00']
  startDate: { type: Date, default: Date.now },
  endDate: Date,
  isActive: { type: Boolean, default: true },
  prescribedBy: String,
  reason: String,
  sideEffects: [String],
  instructions: String,
  refillDate: Date,
  refillReminder: { type: Boolean, default: true },
  color: { type: String, default: '#8B5CF6' },

  // Daily log
  logs: [{
    date: { type: Date, default: Date.now },
    taken: { type: Boolean, default: false },
    takenAt: Date,
    skippedReason: String,
    notes: String
  }],

  streak: { type: Number, default: 0 },
  reminderEnabled: { type: Boolean, default: true }
}, { timestamps: true });

medicationSchema.index({ user: 1, isActive: 1 });

module.exports = mongoose.model('Medication', medicationSchema);
