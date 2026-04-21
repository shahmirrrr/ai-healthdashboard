import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar as CalendarIcon, Clock, MapPin, Phone, Plus, Trash2, X, Loader } from 'lucide-react';
import { appointmentAPI } from '../services/api';
import toast from 'react-hot-toast';
import { format, parseISO } from 'date-fns';

export default function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    doctorName: '',
    specialty: '',
    date: '',
    time: '',
    type: 'checkup',
    clinic: '',
    phone: '',
    reason: ''
  });

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const res = await appointmentAPI.getAll();
      setAppointments(res.data.appointments);
    } catch (error) {
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await appointmentAPI.create(formData);
      toast.success('Appointment booked successfully!');
      setShowModal(false);
      setFormData({
        doctorName: '', specialty: '', date: '', time: '', type: 'checkup', clinic: '', phone: '', reason: ''
      });
      fetchAppointments();
    } catch (error) {
      toast.error('Failed to book appointment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;
    try {
      await appointmentAPI.delete(id);
      toast.success('Appointment cancelled');
      fetchAppointments();
    } catch (error) {
      toast.error('Failed to cancel appointment');
    }
  };

  return (
    <div className="space-y-6 relative h-[calc(100vh-8rem)]">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1">Appointments</h1>
          <p className="text-gray-400 text-sm">Manage your doctor visits and checkups.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={18} /> Book Appointment
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
          {[...Array(3)].map((_, i) => <div key={i} className="h-48 skeleton" />)}
        </div>
      ) : appointments.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 glass-card text-gray-400">
          <CalendarIcon className="w-12 h-12 mb-4 text-gray-500" />
          <p>No upcoming appointments.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 overflow-y-auto pb-6">
          {appointments.map((apt, idx) => {
            const aptDate = parseISO(apt.date);
            const isPast = aptDate < new Date() && new Date().toDateString() !== aptDate.toDateString();

            return (
              <motion.div
                key={apt._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className={`glass-card p-6 relative overflow-hidden ${isPast ? 'opacity-60' : 'border-green-500/20'}`}
              >
                {!isPast && <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 blur-3xl rounded-full pointer-events-none" />}
                
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg
                      ${isPast ? 'bg-gray-800 text-gray-500' : 'bg-gradient-to-br from-green-400 to-emerald-600 text-white shadow-glow-green'}`}>
                      {format(aptDate, 'dd')}
                    </div>
                    <div>
                      <h3 className="text-white font-bold text-lg leading-tight">Dr. {apt.doctorName}</h3>
                      <p className="text-green-400 text-xs font-medium">{apt.specialty || 'General'}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleDelete(apt._id)}
                    className="text-gray-500 hover:text-red-400 p-1 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="space-y-3 mt-6">
                  <div className="flex items-center gap-3 text-sm text-gray-300">
                    <CalendarIcon size={16} className="text-gray-500" />
                    <span>{format(aptDate, 'MMMM do, yyyy')}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-gray-300">
                    <Clock size={16} className="text-gray-500" />
                    <span>{apt.time || 'TBD'}</span>
                    <span className="text-xs bg-white/5 px-2 py-0.5 rounded ml-auto text-gray-400 capitalize">{apt.type}</span>
                  </div>
                  {apt.clinic && (
                    <div className="flex items-center gap-3 text-sm text-gray-300">
                      <MapPin size={16} className="text-gray-500" />
                      <span className="truncate">{apt.clinic}</span>
                    </div>
                  )}
                  {apt.phone && (
                    <div className="flex items-center gap-3 text-sm text-gray-300">
                      <Phone size={16} className="text-gray-500" />
                      <span>{apt.phone}</span>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Booking Modal */}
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
              className="glass-card w-full max-w-lg relative z-10 border-green-500/30 overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-400 to-emerald-600" />
              <div className="p-6 flex justify-between items-center border-b border-white/10">
                <h2 className="text-xl font-bold text-white">Book Appointment</h2>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white">
                  <X size={20} />
                </button>
              </div>

              <div className="p-6 max-h-[70vh] overflow-y-auto">
                <form id="booking-form" onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5">Doctor's Name</label>
                    <input
                      type="text" name="doctorName" required
                      value={formData.doctorName} onChange={handleInputChange}
                      className="input-field" placeholder="e.g. Smith"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1.5">Specialty</label>
                      <input
                        type="text" name="specialty"
                        value={formData.specialty} onChange={handleInputChange}
                        className="input-field" placeholder="e.g. Cardiologist"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1.5">Visit Type</label>
                      <select
                        name="type" value={formData.type} onChange={handleInputChange}
                        className="input-field"
                      >
                        <option value="checkup">General Checkup</option>
                        <option value="followup">Follow-up</option>
                        <option value="specialist">Specialist</option>
                        <option value="telemedicine">Telemedicine</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1.5">Date</label>
                      <input
                        type="date" name="date" required
                        value={formData.date} onChange={handleInputChange}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1.5">Time</label>
                      <input
                        type="time" name="time" required
                        value={formData.time} onChange={handleInputChange}
                        className="input-field"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5">Clinic/Location</label>
                    <input
                      type="text" name="clinic"
                      value={formData.clinic} onChange={handleInputChange}
                      className="input-field" placeholder="e.g. City Hospital, Room 104"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5">Reason for visit</label>
                    <textarea
                      name="reason"
                      value={formData.reason} onChange={handleInputChange}
                      className="input-field min-h-[80px] resize-none" placeholder="Brief description..."
                    />
                  </div>
                </form>
              </div>

              <div className="p-4 border-t border-white/10 bg-dark-800/50 flex justify-end gap-3">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary py-2">
                  Cancel
                </button>
                <button type="submit" form="booking-form" disabled={submitting} className="btn-primary py-2 flex items-center gap-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 shadow-glow-green">
                  {submitting ? <Loader className="w-4 h-4 animate-spin" /> : <CalendarIcon className="w-4 h-4" />}
                  Confirm Booking
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
