import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Activity, Flame, Droplets, Moon, Heart, TrendingUp, Sparkles, Plus, ArrowRight } from 'lucide-react';
import { healthAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

const CircularProgress = ({ score }) => {
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center">
      <svg className="w-40 h-40 transform -rotate-90">
        <circle
          cx="80" cy="80" r="60"
          className="stroke-white/10"
          strokeWidth="12" fill="none"
        />
        <circle
          cx="80" cy="80" r="60"
          className="stroke-purple-500 score-ring transition-all duration-1000 ease-out"
          strokeWidth="12" fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center">
        <span className="text-4xl font-bold text-white">{score}</span>
        <span className="text-xs text-purple-300 font-medium tracking-wider">SCORE</span>
      </div>
    </div>
  );
};

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const res = await healthAPI.getDashboard();
      setData(res.data);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
        {[...Array(4)].map((_, i) => <div key={i} className="h-32 skeleton" />)}
        <div className="lg:col-span-3 h-80 skeleton" />
        <div className="h-80 skeleton" />
      </div>
    );
  }

  const { stats, weeklyScore, recentActivity } = data;

  const statCards = [
    { title: 'Daily Steps', value: stats.steps, target: 10000, unit: 'steps', icon: Activity, color: 'text-blue-400', bg: 'bg-blue-500/20' },
    { title: 'Calories Burned', value: stats.caloriesBurned, target: 2500, unit: 'kcal', icon: Flame, color: 'text-orange-400', bg: 'bg-orange-500/20' },
    { title: 'Water Intake', value: stats.water, target: 8, unit: 'glasses', icon: Droplets, color: 'text-cyan-400', bg: 'bg-cyan-500/20' },
    { title: 'Sleep Duration', value: stats.sleep, target: 8, unit: 'hrs', icon: Moon, color: 'text-purple-400', bg: 'bg-purple-500/20' },
  ];

  return (
    <div className="space-y-6">
      {/* Header & Quick Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard Overview</h1>
          <p className="text-gray-400 text-sm">Here is your health summary for today.</p>
        </div>
        <div className="flex gap-3">
          <Link to="/insights" className="btn-secondary text-sm py-2 px-4 flex items-center gap-2 border-purple-500/30 hover:border-purple-500/50">
            <Sparkles size={16} className="text-purple-400" />
            AI Insights
          </Link>
          <Link to="/logging" className="btn-primary text-sm py-2 px-4 flex items-center gap-2">
            <Plus size={16} />
            Log Health
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {statCards.map((stat, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="stat-card group"
          >
            <div className="flex justify-between items-start mb-4">
              <div className={`p-3 rounded-xl ${stat.bg} ${stat.color} group-hover:scale-110 transition-transform`}>
                <stat.icon size={24} />
              </div>
              <span className="text-xs font-medium text-gray-500 bg-white/5 px-2 py-1 rounded-md">
                Today
              </span>
            </div>
            <div>
              <h3 className="text-gray-400 text-sm font-medium mb-1">{stat.title}</h3>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-white">{stat.value}</span>
                <span className="text-sm text-gray-500">/ {stat.target} {stat.unit}</span>
              </div>
              {/* Mini progress bar */}
              <div className="h-1.5 w-full bg-white/5 rounded-full mt-3 overflow-hidden">
                <div 
                  className={`h-full rounded-full ${stat.bg.replace('/20', '')}`}
                  style={{ width: `${Math.min((stat.value / stat.target) * 100, 100)}%` }}
                />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Health Score */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="glass-card p-6 flex flex-col items-center justify-center relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 blur-3xl rounded-full" />
          <h3 className="text-lg font-semibold text-white mb-6 w-full text-left">Weekly Health Score</h3>
          <CircularProgress score={weeklyScore} />
          <p className="text-center text-gray-400 mt-6 text-sm">
            Based on your activity, nutrition, and sleep patterns over the last 7 days.
          </p>
        </motion.div>

        {/* AI Tip of the Day */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
          className="lg:col-span-2 rounded-2xl p-6 bg-gradient-to-br from-purple-900/40 to-indigo-900/40 border border-purple-500/20 relative overflow-hidden"
        >
          <div className="absolute -right-10 -top-10 w-40 h-40 bg-pink-500/20 blur-3xl rounded-full pointer-events-none" />
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-purple-400" />
            </div>
            <h3 className="text-lg font-semibold text-white">AI Health Tip</h3>
          </div>
          
          <div className="glass-card p-5 border-purple-500/30">
            <p className="text-gray-200 leading-relaxed text-lg">
              "You've been consistent with your water intake, but your sleep has dropped below 7 hours for two consecutive days. Try winding down 30 minutes earlier tonight and avoiding screens to boost your recovery."
            </p>
          </div>

          <div className="mt-6 flex justify-end">
            <Link to="/insights" className="text-sm font-medium text-purple-400 hover:text-purple-300 flex items-center gap-1 transition-colors">
              View all insights <ArrowRight size={14} />
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Recent Activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="glass-card p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-white">Recent Activity</h3>
          <Link to="/logging" className="text-sm text-purple-400 hover:text-purple-300">View All</Link>
        </div>
        
        <div className="space-y-4">
          {recentActivity?.length > 0 ? (
            recentActivity.slice(0, 5).map((log, idx) => (
              <div key={idx} className="flex items-center justify-between p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-dark-800 flex items-center justify-center">
                    {log.type === 'exercise' && <Activity size={18} className="text-blue-400" />}
                    {log.type === 'meal' && <Flame size={18} className="text-orange-400" />}
                    {log.type === 'water' && <Droplets size={18} className="text-cyan-400" />}
                    {log.type === 'sleep' && <Moon size={18} className="text-purple-400" />}
                    {log.type === 'vitals' && <Heart size={18} className="text-pink-400" />}
                    {log.type === 'symptom' && <TrendingUp size={18} className="text-red-400" />}
                  </div>
                  <div>
                    <p className="text-white font-medium capitalize">{log.type}</p>
                    <p className="text-xs text-gray-400">
                      {new Date(log.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  {log.type === 'water' && <span className="text-cyan-400 font-medium">+{log.water?.amount} ml</span>}
                  {log.type === 'sleep' && <span className="text-purple-400 font-medium">{log.sleep?.duration} hrs</span>}
                  {log.type === 'exercise' && <span className="text-blue-400 font-medium">{log.exercise?.duration} min</span>}
                  {log.type === 'meal' && <span className="text-orange-400 font-medium">{log.meal?.calories} kcal</span>}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-gray-500">
              No recent activity. Start logging to see data here!
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
