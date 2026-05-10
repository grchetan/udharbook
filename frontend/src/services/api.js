// =============================================
// API Service - Axios Configuration
// Backend se baat karne ke liye
// =============================================

import axios from 'axios';

// Base URL set karo
const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' }
});

// =============================================
// REQUEST INTERCEPTOR
// Har request mein token attach karo
// =============================================
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('udharbook_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// =============================================
// RESPONSE INTERCEPTOR
// Error handling centralize karo
// =============================================
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    // Token expire ya invalid - logout karo
    if (error.response?.status === 401) {
      localStorage.removeItem('udharbook_token');
      localStorage.removeItem('udharbook_user');
      window.location.href = '/login';
    }
    
    const message = error.response?.data?.message || 'Kuch galat ho gaya';
    return Promise.reject(new Error(message));
  }
);

// =============================================
// AUTH SERVICES
// =============================================
export const authService = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateSettings: (data) => api.put('/auth/settings', data),
};

// =============================================
// ENTRY SERVICES
// =============================================
export const entryService = {
  getAll: (params) => api.get('/entries', { params }),
  getOne: (id) => api.get(`/entries/${id}`),
  create: (data) => api.post('/entries', data),
  update: (id, data) => api.put(`/entries/${id}`, data),
  delete: (id) => api.delete(`/entries/${id}`),
  addPayment: (id, data) => api.post(`/entries/${id}/payment`, data),
  markPaid: (id) => api.put(`/entries/${id}/markpaid`),
};

// =============================================
// STATS SERVICES
// =============================================
export const statsService = {
  getDashboard: () => api.get('/stats/dashboard'),
};

// =============================================
// CONTACT SERVICES
// =============================================
export const contactService = {
  getAll: () => api.get('/contacts'),
  create: (data) => api.post('/contacts', data),
  update: (id, data) => api.put(`/contacts/${id}`, data),
  delete: (id) => api.delete(`/contacts/${id}`),
};

// =============================================
// REMINDER SERVICES
// =============================================
export const reminderService = {
  getToday: () => api.get('/reminders/today'),
  getOverdue: () => api.get('/reminders/overdue'),
};

export default api;
