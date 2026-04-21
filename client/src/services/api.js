import axios from 'axios';

const API_BASE = 'http://localhost:5001/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' }
});

// Attach token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('healthToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('healthToken');
      localStorage.removeItem('healthUser');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
};

// Health
export const healthAPI = {
  createLog: (data) => api.post('/health/log', data),
  getLogs: (params) => api.get('/health/logs', { params }),
  getDashboard: () => api.get('/health/dashboard'),
  getAnalytics: (params) => api.get('/health/analytics', { params }),
  deleteLog: (id) => api.delete(`/health/log/${id}`),
};

// AI
export const aiAPI = {
  chat: (data) => api.post('/ai/chat', data),
  getInsights: () => api.get('/ai/insights'),
  getWeeklySummary: () => api.get('/ai/weekly-summary'),
  symptomCheck: (symptoms) => api.post('/ai/symptom-check', { symptoms }),
  getConversations: () => api.get('/ai/conversations'),
};

// Appointments
export const appointmentAPI = {
  getAll: (params) => api.get('/appointments', { params }),
  create: (data) => api.post('/appointments', data),
  update: (id, data) => api.put(`/appointments/${id}`, data),
  delete: (id) => api.delete(`/appointments/${id}`),
};

// Medications
export const medicationAPI = {
  getAll: (params) => api.get('/medications', { params }),
  create: (data) => api.post('/medications', data),
  update: (id, data) => api.put(`/medications/${id}`, data),
  logTaken: (id, data) => api.post(`/medications/${id}/log`, data),
  delete: (id) => api.delete(`/medications/${id}`),
};

// Profile
export const profileAPI = {
  get: () => api.get('/profile'),
  update: (data) => api.put('/profile', data),
  changePassword: (data) => api.put('/profile/change-password', data),
};

export default api;
