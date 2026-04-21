const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  doctorName: {
    type: String,
    required: [true, 'Doctor name is required']
  },
  specialty: String,
  clinic: String,
  address: String,
  phone: String,
  date: {
    type: Date,
    required: [true, 'Appointment date is required']
  },
  time: String,
  duration: { type: Number, default: 30 }, // minutes
  type: {
    type: String,
    enum: ['checkup', 'followup', 'specialist', 'emergency', 'telemedicine', 'other'],
    default: 'checkup'
  },
  status: {
    type: String,
    enum: ['upcoming', 'completed', 'cancelled', 'rescheduled'],
    default: 'upcoming'
  },
  reason: String,
  notes: String,
  doctorNotes: String,
  prescription: String,
  followUpDate: Date,
  reminderSent: { type: Boolean, default: false },
  reminderTime: {
    type: String,
    enum: ['1hour', '3hours', '1day', '2days'],
    default: '1day'
  }
}, { timestamps: true });

appointmentSchema.index({ user: 1, date: 1 });

module.exports = mongoose.model('Appointment', appointmentSchema);
