import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Pill, Plus, Check, X, Clock, Loader, AlertCircle } from 'lucide-react';
import { medicationAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function Medications() {
  const [medications, setMedications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '', dosage: '', unit: 'mg', frequency: 'once_daily', times: ['08:00'], instructions: ''
  });

  useEffect(() => {
    fetchMedications();
  }, []);

  const fetchMedications = async () => {
    try {
      const res = await medicationAPI.getAll();
      setMedications(res.data.medications);
    } catch (error) {
      toast.error('Failed to load medications');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleTimeChange = (index, value) => {
    const newTimes = [...formData.times];
    newTimes[index] = value;
    setFormData(prev => ({ ...prev, times: newTimes }));
  };

  const addTimeSlot = () => {
    setFormData(prev => ({ ...prev, times: [...prev.times, '12:00'] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await medicationAPI.create(formData);
      toast.success('Medication added successfully!');
      setShowModal(false);
      setFormData({ name: '', dosage: '', unit: 'mg', frequency: 'once_daily', times: ['08:00'], instructions: '' });
      fetchMedications();
    } catch (error) {
      toast.error('Failed to add medication');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogTaken = async (id, taken) => {
    try {
      await medicationAPI.logTaken(id, { taken });
      toast.success(taken ? 'Marked as taken!' : 'Marked as skipped');
      fetchMedications();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1">Medications</h1>
          <p className="text-gray-400 text-sm">Track your prescriptions and supplements.</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 shadow-glow-orange">
          <Plus size={18} /> Add Medication
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
          {[...Array(3)].map((_, i) => <div key={i} className="h-48 skeleton" />)}
        </div>
      ) : medications.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 glass-card text-gray-400">
          <Pill className="w-12 h-12 mb-4 text-gray-500" />
          <p>No medications added yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {medications.map((med, idx) => {
            const today = new Date().setHours(0,0,0,0);
            const todayLog = med.logs?.find(l => new Date(l.date).setHours(0,0,0,0) === today);
            const isTaken = todayLog?.taken;

            return (
              <motion.div
                key={med._id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.1 }}
                className={`glass-card p-6 relative overflow-hidden transition-all duration-300 ${isTaken ? 'border-green-500/30' : 'border-orange-500/20'}`}
              >
                <div className={`absolute top-0 right-0 w-32 h-32 blur-3xl rounded-full pointer-events-none ${isTaken ? 'bg-green-500/10' : 'bg-orange-500/10'}`} />
                
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${isTaken ? 'bg-green-500/20 text-green-400' : 'bg-orange-500/20 text-orange-400'}`}>
                      <Pill size={24} />
                    </div>
                    <div>
                      <h3 className="text-white font-bold text-lg leading-tight">{med.name}</h3>
                      <p className="text-gray-400 text-sm">{med.dosage} {med.unit}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 mt-4 mb-6">
                  <div className="flex items-center gap-3 text-sm text-gray-300">
                    <Clock size={16} className="text-gray-500" />
                    <span>{med.times.join(', ')}</span>
                    <span className="text-xs bg-white/5 px-2 py-0.5 rounded ml-auto text-gray-400 capitalize">{med.frequency.replace('_', ' ')}</span>
                  </div>
                  {med.instructions && (
                    <div className="flex items-start gap-3 text-sm text-gray-300">
                      <AlertCircle size={16} className="text-gray-500 mt-0.5 flex-shrink-0" />
                      <span className="line-clamp-2">{med.instructions}</span>
                    </div>
                  )}
                </div>

                {/* Daily Action */}
                <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-400">Today's Status</span>
                  {isTaken ? (
                    <div className="flex items-center gap-1.5 text-green-400 bg-green-500/10 px-3 py-1.5 rounded-lg text-sm font-medium">
                      <Check size={16} /> Taken
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleLogTaken(med._id, false)}
                        className="p-1.5 rounded-lg text-gray-400 hover:bg-white/10 hover:text-red-400 transition-colors"
                        title="Skip"
                      >
                        <X size={18} />
                      </button>
                      <button 
                        onClick={() => handleLogTaken(med._id, true)}
                        className="px-3 py-1.5 rounded-lg bg-orange-500 hover:bg-orange-400 text-white text-sm font-medium transition-colors flex items-center gap-1 shadow-glow-orange"
                      >
                        Take Now
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Add Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setShowModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card w-full max-w-md relative z-10 border-orange-500/30 overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-500 to-amber-500" />
              <div className="p-6 flex justify-between items-center border-b border-white/10">
                <h2 className="text-xl font-bold text-white flex items-center gap-2"><Pill className="text-orange-400" /> Add Medication</h2>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white">
                  <X size={20} />
                </button>
              </div>

              <div className="p-6 max-h-[70vh] overflow-y-auto">
                <form id="med-form" onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5">Medication Name</label>
                    <input type="text" name="name" required value={formData.name} onChange={handleInputChange} className="input-field" placeholder="e.g. Amoxicillin" />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1.5">Dosage</label>
                      <input type="number" name="dosage" required value={formData.dosage} onChange={handleInputChange} className="input-field" placeholder="e.g. 500" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1.5">Unit</label>
                      <select name="unit" value={formData.unit} onChange={handleInputChange} className="input-field">
                        <option value="mg">mg</option>
                        <option value="g">g</option>
                        <option value="ml">ml</option>
                        <option value="pills">pills</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5">Frequency</label>
                    <select name="frequency" value={formData.frequency} onChange={handleInputChange} className="input-field">
                      <option value="once_daily">Once Daily</option>
                      <option value="twice_daily">Twice Daily</option>
                      <option value="three_times_daily">Three Times Daily</option>
                      <option value="as_needed">As Needed</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5 flex justify-between">
                      Reminder Times
                      <button type="button" onClick={addTimeSlot} className="text-orange-400 text-xs hover:text-orange-300 flex items-center"><Plus size={12}/> Add Time</button>
                    </label>
                    <div className="space-y-2">
                      {formData.times.map((time, idx) => (
                        <input key={idx} type="time" required value={time} onChange={(e) => handleTimeChange(idx, e.target.value)} className="input-field" />
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5">Special Instructions (Optional)</label>
                    <input type="text" name="instructions" value={formData.instructions} onChange={handleInputChange} className="input-field" placeholder="e.g. Take with food" />
                  </div>
                </form>
              </div>

              <div className="p-4 border-t border-white/10 bg-dark-800/50 flex justify-end gap-3">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary py-2">Cancel</button>
                <button type="submit" form="med-form" disabled={submitting} className="btn-primary py-2 flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 shadow-glow-orange">
                  {submitting ? <Loader className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                  Save Medication
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
