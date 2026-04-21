import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Settings, Bell, Shield, Heart, Activity, Loader, Check } from 'lucide-react';
import { profileAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [formData, setFormData] = useState({
    name: user?.name || '',
    gender: user?.gender || '',
    bloodType: user?.bloodType || '',
    height: user?.height || '',
    weight: user?.weight || '',
    healthGoals: {
      dailySteps: user?.healthGoals?.dailySteps || 10000,
      dailyWater: user?.healthGoals?.dailyWater || 8,
      dailySleep: user?.healthGoals?.dailySleep || 8
    },
    notifications: {
      email: user?.notifications?.email ?? true,
      medicationReminders: user?.notifications?.medicationReminders ?? true,
      appointmentReminders: user?.notifications?.appointmentReminders ?? true
    }
  });

  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        ...user,
        healthGoals: { ...prev.healthGoals, ...user.healthGoals },
        notifications: { ...prev.notifications, ...user.notifications }
      }));
    }
  }, [user]);

  const handleInputChange = (field, value, category = null) => {
    if (category) {
      setFormData(prev => ({
        ...prev,
        [category]: { ...prev[category], [field]: value }
      }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await profileAPI.update(formData);
      updateUser(res.data.user);
      toast.success('Profile updated successfully!');
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white mb-1">Profile & Settings</h1>
        <p className="text-gray-400 text-sm">Manage your account and preferences.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Sidebar Nav */}
        <div className="glass-card p-4 space-y-2 h-fit">
          {[
            { id: 'general', icon: User, label: 'General Info' },
            { id: 'goals', icon: Activity, label: 'Health Goals' },
            { id: 'notifications', icon: Bell, label: 'Notifications' },
            { id: 'security', icon: Shield, label: 'Security' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm font-medium ${
                activeTab === tab.id
                  ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                  : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'
              }`}
            >
              <tab.icon size={18} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="md:col-span-3">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-6 md:p-8 border-purple-500/10"
          >
            <form onSubmit={handleSubmit}>
              {activeTab === 'general' && (
                <div className="space-y-6">
                  <div className="flex items-center gap-6 pb-6 border-b border-white/10">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-3xl text-white font-bold border-4 border-dark-900 shadow-glow">
                      {user?.name?.charAt(0)?.toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">{user?.name}</h3>
                      <p className="text-gray-400">{user?.email}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <label className="block text-sm font-medium text-gray-300 mb-1.5">Full Name</label>
                      <input type="text" value={formData.name} onChange={(e) => handleInputChange('name', e.target.value)} className="input-field" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1.5">Gender</label>
                      <select value={formData.gender} onChange={(e) => handleInputChange('gender', e.target.value)} className="input-field">
                        <option value="">Select...</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1.5">Blood Type</label>
                      <select value={formData.bloodType} onChange={(e) => handleInputChange('bloodType', e.target.value)} className="input-field">
                        <option value="">Select...</option>
                        <option value="A+">A+</option> <option value="A-">A-</option>
                        <option value="B+">B+</option> <option value="B-">B-</option>
                        <option value="O+">O+</option> <option value="O-">O-</option>
                        <option value="AB+">AB+</option> <option value="AB-">AB-</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1.5">Height (cm)</label>
                      <input type="number" value={formData.height} onChange={(e) => handleInputChange('height', e.target.value)} className="input-field" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1.5">Weight (kg)</label>
                      <input type="number" value={formData.weight} onChange={(e) => handleInputChange('weight', e.target.value)} className="input-field" />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'goals' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2"><Activity className="text-purple-400" /> Daily Targets</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1.5">Daily Steps Target</label>
                      <input type="number" value={formData.healthGoals.dailySteps} onChange={(e) => handleInputChange('dailySteps', Number(e.target.value), 'healthGoals')} className="input-field" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1.5">Daily Water Target (Glasses)</label>
                      <input type="number" value={formData.healthGoals.dailyWater} onChange={(e) => handleInputChange('dailyWater', Number(e.target.value), 'healthGoals')} className="input-field" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1.5">Daily Sleep Target (Hours)</label>
                      <input type="number" value={formData.healthGoals.dailySleep} onChange={(e) => handleInputChange('dailySleep', Number(e.target.value), 'healthGoals')} className="input-field" />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'notifications' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2"><Bell className="text-purple-400" /> Preferences</h3>
                  <div className="space-y-4">
                    {[
                      { id: 'email', label: 'Email Notifications', desc: 'Receive general updates and reports' },
                      { id: 'medicationReminders', label: 'Medication Reminders', desc: 'Get alerted when it\'s time for meds' },
                      { id: 'appointmentReminders', label: 'Appointment Reminders', desc: 'Never miss a doctor\'s visit' }
                    ].map(pref => (
                      <div key={pref.id} className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
                        <div>
                          <p className="font-medium text-white">{pref.label}</p>
                          <p className="text-xs text-gray-400">{pref.desc}</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" className="sr-only peer" checked={formData.notifications[pref.id]} onChange={(e) => handleInputChange(pref.id, e.target.checked, 'notifications')} />
                          <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-500"></div>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'security' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2"><Shield className="text-purple-400" /> Change Password</h3>
                  <div className="space-y-4 text-center py-8">
                    <p className="text-gray-400 mb-4">Password change functionality goes here.</p>
                    <button type="button" className="btn-secondary">Request Password Reset Link</button>
                  </div>
                </div>
              )}

              {activeTab !== 'security' && (
                <div className="mt-8 pt-6 border-t border-white/10 flex justify-end">
                  <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
                    {loading ? <Loader className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                    Save Changes
                  </button>
                </div>
              )}
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
