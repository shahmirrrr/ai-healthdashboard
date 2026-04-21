const HealthLog = require('../models/HealthLog');

// @desc    Create health log
// @route   POST /api/health/log
const createLog = async (req, res) => {
  try {
    const log = await HealthLog.create({ ...req.body, user: req.user._id });
    res.status(201).json({ message: 'Health log created!', log });
  } catch (error) {
    console.error('Create log error:', error);
    res.status(500).json({ error: 'Failed to create health log' });
  }
};

// @desc    Get all logs for user (with filters)
// @route   GET /api/health/logs
const getLogs = async (req, res) => {
  try {
    const { type, startDate, endDate, limit = 50 } = req.query;

    let query = { user: req.user._id };
    if (type) query.type = type;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const logs = await HealthLog.find(query)
      .sort({ date: -1 })
      .limit(parseInt(limit));

    res.json({ logs });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch logs' });
  }
};

// @desc    Get dashboard summary (today's stats)
// @route   GET /api/health/dashboard
const getDashboardStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayLogs = await HealthLog.find({
      user: req.user._id,
      date: { $gte: today, $lt: tomorrow }
    });

    // Calculate today's stats
    const stats = {
      steps: 0, calories: 0, caloriesBurned: 0,
      water: 0, sleep: 0, heartRate: null, mood: null
    };

    todayLogs.forEach(log => {
      if (log.type === 'exercise') {
        stats.steps += log.exercise?.steps || 0;
        stats.caloriesBurned += log.exercise?.caloriesBurned || 0;
      }
      if (log.type === 'meal') stats.calories += log.meal?.calories || 0;
      if (log.type === 'water') stats.water += log.water?.amount || 0;
      if (log.type === 'sleep') stats.sleep += log.sleep?.duration || 0;
      if (log.type === 'vitals' && log.vitals?.heartRate) stats.heartRate = log.vitals.heartRate;
      if (log.type === 'mood') stats.mood = log.mood?.score;
    });

    // Weekly health score (last 7 days average)
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weekLogs = await HealthLog.find({
      user: req.user._id,
      date: { $gte: weekAgo }
    });

    const weeklyScore = calculateHealthScore(weekLogs);
    const recentActivity = await HealthLog.find({ user: req.user._id })
      .sort({ date: -1 }).limit(10);

    res.json({ stats, weeklyScore, recentActivity });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
};

// @desc    Get analytics data
// @route   GET /api/health/analytics
const getAnalytics = async (req, res) => {
  try {
    const { period = '30' } = req.query;
    const days = parseInt(period);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    startDate.setHours(0, 0, 0, 0);

    const logs = await HealthLog.find({
      user: req.user._id,
      date: { $gte: startDate }
    }).sort({ date: 1 });

    // Group by day and type
    const grouped = {};
    logs.forEach(log => {
      const day = log.date.toISOString().split('T')[0];
      if (!grouped[day]) grouped[day] = {};
      if (!grouped[day][log.type]) grouped[day][log.type] = [];
      grouped[day][log.type].push(log);
    });

    // Build time-series data
    const timeSeriesData = Object.entries(grouped).map(([date, types]) => {
      const calories = types.meal?.reduce((s, l) => s + (l.meal?.calories || 0), 0) || 0;
      const water = types.water?.reduce((s, l) => s + (l.water?.amount || 0), 0) || 0;
      const sleep = types.sleep?.reduce((s, l) => s + (l.sleep?.duration || 0), 0) || 0;
      const steps = types.exercise?.reduce((s, l) => s + (l.exercise?.steps || 0), 0) || 0;
      const mood = types.mood?.[0]?.mood?.score || null;
      const heartRate = types.vitals?.[0]?.vitals?.heartRate || null;
      const caloriesBurned = types.exercise?.reduce((s, l) => s + (l.exercise?.caloriesBurned || 0), 0) || 0;

      return { date, calories, water, sleep, steps, mood, heartRate, caloriesBurned };
    });

    res.json({ timeSeriesData, totalLogs: logs.length });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
};

// @desc    Delete a health log
// @route   DELETE /api/health/log/:id
const deleteLog = async (req, res) => {
  try {
    const log = await HealthLog.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!log) return res.status(404).json({ error: 'Log not found' });
    res.json({ message: 'Log deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete log' });
  }
};

// Helper: Calculate health score from logs
function calculateHealthScore(logs) {
  if (!logs.length) return 72;

  let score = 50;
  const hasExercise = logs.some(l => l.type === 'exercise');
  const hasMeal = logs.some(l => l.type === 'meal');
  const hasSleep = logs.some(l => l.type === 'sleep');
  const hasWater = logs.some(l => l.type === 'water');
  const hasMood = logs.some(l => l.type === 'mood');

  if (hasExercise) score += 12;
  if (hasMeal) score += 8;
  if (hasSleep) score += 12;
  if (hasWater) score += 8;
  if (hasMood) score += 5;

  const sleepLogs = logs.filter(l => l.type === 'sleep');
  const avgSleep = sleepLogs.reduce((s, l) => s + (l.sleep?.duration || 0), 0) / (sleepLogs.length || 1);
  if (avgSleep >= 7 && avgSleep <= 9) score += 5;

  return Math.min(100, Math.max(0, score));
}

module.exports = { createLog, getLogs, getDashboardStats, getAnalytics, deleteLog };
