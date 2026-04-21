const mongoose = require('mongoose');

const healthLogSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  },
  type: {
    type: String,
    enum: ['symptom', 'meal', 'sleep', 'water', 'exercise', 'mood', 'vitals'],
    required: true
  },
  // Symptom data
  symptom: {
    name: String,
    severity: { type: Number, min: 1, max: 10 },
    location: String,
    notes: String,
    duration: String
  },
  // Meal data
  meal: {
    name: String,
    mealType: { type: String, enum: ['breakfast', 'lunch', 'dinner', 'snack'] },
    calories: Number,
    protein: Number,
    carbs: Number,
    fat: Number,
    fiber: Number,
    items: [{ name: String, calories: Number, portion: String }]
  },
  // Sleep data
  sleep: {
    bedtime: String,
    wakeTime: String,
    duration: Number,        // hours
    quality: { type: Number, min: 1, max: 5 },
    deepSleep: Number,
    remSleep: Number,
    notes: String
  },
  // Water data
  water: {
    amount: Number,          // ml or glasses
    unit: { type: String, default: 'glasses' }
  },
  // Exercise data
  exercise: {
    type: String,
    duration: Number,        // minutes
    intensity: { type: String, enum: ['low', 'medium', 'high'] },
    caloriesBurned: Number,
    distance: Number,
    steps: Number,
    heartRateAvg: Number,
    notes: String
  },
  // Mood data
  mood: {
    score: { type: Number, min: 1, max: 10 },
    label: String,
    energy: { type: Number, min: 1, max: 10 },
    stress: { type: Number, min: 1, max: 10 },
    notes: String
  },
  // Vitals
  vitals: {
    heartRate: Number,
    bloodPressureSystolic: Number,
    bloodPressureDiastolic: Number,
    temperature: Number,
    oxygenSaturation: Number,
    weight: Number,
    bloodSugar: Number
  },
  healthScore: { type: Number, min: 0, max: 100 },
  tags: [String]
}, { timestamps: true });

healthLogSchema.index({ user: 1, date: -1 });
healthLogSchema.index({ user: 1, type: 1 });

module.exports = mongoose.model('HealthLog', healthLogSchema);
