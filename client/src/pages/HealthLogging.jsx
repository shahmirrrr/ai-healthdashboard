import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Flame, Droplets, Moon, Heart, TrendingUp, Check, Loader, Plus } from 'lucide-react';
import BodyDiagram from '../components/BodyDiagram';
import { healthAPI } from '../services/api';
import toast from 'react-hot-toast';

const LOG_TYPES = [
  { id: 'water', name: 'Water', icon: Droplets, color: 'text-cyan-400', bg: 'bg-cyan-500/20' },
  { id: 'sleep', name: 'Sleep', icon: Moon, color: 'text-purple-400', bg: 'bg-purple-500/20' },
  { id: 'exercise', name: 'Exercise', icon: Activity, color: 'text-blue-400', bg: 'bg-blue-500/20' },
  { id: 'meal', name: 'Meal', icon: Flame, color: 'text-orange-400', bg: 'bg-orange-500/20' },
  { id: 'symptom', name: 'Symptom', icon: TrendingUp, color: 'text-red-400', bg: 'bg-red-500/20' },
  { id: 'vitals', name: 'Vitals', icon: Heart, color: 'text-pink-400', bg: 'bg-pink-500/20' }
];

export default function HealthLogging() {
  const [activeType, setActiveType] = useState('water');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({});

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const payload = { type: activeType, [activeType]: formData };
      await healthAPI.createLog(payload);
      toast.success(`${activeType.charAt(0).toUpperCase() + activeType.slice(1)} logged successfully!`);
      setFormData({});
    } catch (error) {
      toast.error('Failed to save log');
    } finally {
      setLoading(false);
    }
  };

  const renderFormFields = () => {
    switch (activeType) {
      case 'water':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Amount (ml)</label>
              <input
                type="number"
                value={formData.amount || ''}
                onChange={(e) => handleInputChange('amount', Number(e.target.value))}
                className="input-field"
                placeholder="e.g. 250"
                required
              />
            </div>
            
            <div className="grid grid-cols-4 gap-3 pt-2">
              {[250, 500, 750, 1000].map(amt => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => handleInputChange('amount', amt)}
                  className={`py-2 rounded-xl text-sm font-medium transition-colors ${
                    formData.amount === amt 
                      ? 'bg-cyan-500/30 text-cyan-400 border border-cyan-500/50' 
                      : 'bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10'
                  }`}
                >
                  +{amt}
                </button>
              ))}
            </div>
          </div>
        );

      case 'sleep':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Duration (Hours)</label>
                <input
                  type="number"
                  step="0.5"
                  value={formData.duration || ''}
                  onChange={(e) => handleInputChange('duration', Number(e.target.value))}
                  className="input-field"
                  placeholder="e.g. 7.5"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Quality (1-5)</label>
                <input
                  type="number"
                  min="1" max="5"
                  value={formData.quality || ''}
                  onChange={(e) => handleInputChange('quality', Number(e.target.value))}
                  className="input-field"
                  placeholder="e.g. 4"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Notes (Optional)</label>
              <textarea
                value={formData.notes || ''}
                onChange={(e) => handleInputChange('notes', e.target.value)}
                className="input-field min-h-[100px] resize-none"
                placeholder="How did you sleep?"
              />
            </div>
          </div>
        );

      case 'exercise':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Activity Type</label>
              <input
                type="text"
                value={formData.type || ''}
                onChange={(e) => handleInputChange('type', e.target.value)}
                className="input-field"
                placeholder="e.g. Running, Yoga, Weightlifting"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Duration (min)</label>
                <input
                  type="number"
                  value={formData.duration || ''}
                  onChange={(e) => handleInputChange('duration', Number(e.target.value))}
                  className="input-field"
                  placeholder="e.g. 45"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Intensity</label>
                <select
                  value={formData.intensity || 'medium'}
                  onChange={(e) => handleInputChange('intensity', e.target.value)}
                  className="input-field"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Calories Burned (Estimated)</label>
              <input
                type="number"
                value={formData.caloriesBurned || ''}
                onChange={(e) => handleInputChange('caloriesBurned', Number(e.target.value))}
                className="input-field"
                placeholder="e.g. 300"
              />
            </div>
          </div>
        );

      case 'meal':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Meal Name / Description</label>
              <input
                type="text"
                value={formData.name || ''}
                onChange={(e) => handleInputChange('name', e.target.value)}
                className="input-field"
                placeholder="e.g. Grilled Chicken Salad"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Meal Type</label>
                <select
                  value={formData.mealType || 'lunch'}
                  onChange={(e) => handleInputChange('mealType', e.target.value)}
                  className="input-field"
                >
                  <option value="breakfast">Breakfast</option>
                  <option value="lunch">Lunch</option>
                  <option value="dinner">Dinner</option>
                  <option value="snack">Snack</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Calories</label>
                <input
                  type="number"
                  value={formData.calories || ''}
                  onChange={(e) => handleInputChange('calories', Number(e.target.value))}
                  className="input-field"
                  placeholder="e.g. 450"
                  required
                />
              </div>
            </div>
          </div>
        );

      case 'symptom':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <BodyDiagram 
              selectedPart={formData.location} 
              onSelectPart={(part) => handleInputChange('location', part)} 
            />
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Body Location</label>
                <input
                  type="text"
                  value={formData.location || ''}
                  onChange={(e) => handleInputChange('location', e.target.value)}
                  className="input-field mb-4"
                  placeholder="e.g. Head, Chest (Click diagram to auto-fill)"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Symptom</label>
                <input
                  type="text"
                  value={formData.name || ''}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="input-field"
                  placeholder="e.g. Sharp pain, Nausea, Aching"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Severity (1-10)</label>
                  <input
                    type="number"
                    min="1" max="10"
                    value={formData.severity || ''}
                    onChange={(e) => handleInputChange('severity', Number(e.target.value))}
                    className="input-field"
                    placeholder="e.g. 6"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Duration</label>
                  <input
                    type="text"
                    value={formData.duration || ''}
                    onChange={(e) => handleInputChange('duration', e.target.value)}
                    className="input-field"
                    placeholder="e.g. 2 hours"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Notes</label>
                <textarea
                  value={formData.notes || ''}
                  onChange={(e) => handleInputChange('notes', e.target.value)}
                  className="input-field min-h-[80px] resize-none"
                  placeholder="Any triggers or extra details?"
                />
              </div>
            </div>
          </div>
        );

      case 'vitals':
        return (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Heart Rate (bpm)</label>
              <input
                type="number"
                value={formData.heartRate || ''}
                onChange={(e) => handleInputChange('heartRate', Number(e.target.value))}
                className="input-field"
                placeholder="e.g. 72"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                value={formData.weight || ''}
                onChange={(e) => handleInputChange('weight', Number(e.target.value))}
                className="input-field"
                placeholder="e.g. 70.5"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">BP Systolic</label>
              <input
                type="number"
                value={formData.bloodPressureSystolic || ''}
                onChange={(e) => handleInputChange('bloodPressureSystolic', Number(e.target.value))}
                className="input-field"
                placeholder="120"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">BP Diastolic</label>
              <input
                type="number"
                value={formData.bloodPressureDiastolic || ''}
                onChange={(e) => handleInputChange('bloodPressureDiastolic', Number(e.target.value))}
                className="input-field"
                placeholder="80"
              />
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white mb-2">Log Health Data</h1>
        <p className="text-gray-400 text-sm">Keep track of your daily activities, vitals, and symptoms.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
        {LOG_TYPES.map((type) => {
          const isActive = activeType === type.id;
          return (
            <button
              key={type.id}
              onClick={() => {
                setActiveType(type.id);
                setFormData({});
              }}
              className={`p-4 rounded-2xl flex flex-col items-center justify-center gap-2 transition-all duration-300 border ${
                isActive 
                  ? `${type.bg} border-${type.color.split('-')[1]}-500/50 shadow-lg scale-105` 
                  : 'bg-white/5 border-white/10 hover:bg-white/10 hover:scale-105'
              }`}
            >
              <type.icon size={24} className={isActive ? type.color : 'text-gray-400'} />
              <span className={`text-xs font-semibold ${isActive ? 'text-white' : 'text-gray-400'}`}>
                {type.name}
              </span>
            </button>
          );
        })}
      </div>

      <motion.div
        key={activeType}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="glass-card p-6 md:p-8 relative overflow-hidden"
      >
        <div className={`absolute top-0 right-0 w-64 h-64 blur-3xl rounded-full opacity-20 pointer-events-none ${
          LOG_TYPES.find(t => t.id === activeType)?.bg.replace('/20', '')
        }`} />
        
        <form onSubmit={handleSubmit} className="relative z-10">
          <div className="mb-6 flex items-center gap-3">
            {(() => {
              const TypeIcon = LOG_TYPES.find(t => t.id === activeType)?.icon;
              const typeColor = LOG_TYPES.find(t => t.id === activeType)?.color;
              return <TypeIcon className={`w-6 h-6 ${typeColor}`} />;
            })()}
            <h2 className="text-xl font-bold text-white capitalize">Add {activeType} Log</h2>
          </div>

          <div className="mb-8">
            {renderFormFields()}
          </div>

          <div className="flex justify-end gap-3">
            <button 
              type="button" 
              onClick={() => setFormData({})}
              className="btn-secondary"
            >
              Clear
            </button>
            <button 
              type="submit" 
              disabled={loading || Object.keys(formData).length === 0}
              className="btn-primary flex items-center gap-2"
            >
              {loading ? <Loader className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              Save Entry
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
