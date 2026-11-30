import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to all requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Auth API
export const authAPI = {
  login: (username, password) => {
    return api.post('/auth/login', { 
      username: username, 
      password: password 
    });
  },
  logout: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
  },
  getMe: () => api.get('/auth/me'),
  isAuthenticated: () => {
    return localStorage.getItem('access_token') !== null;
  },
  getUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }
};

// Members API
export const memberAPI = {
  getAll: () => api.get('/members/'), // Added slash
  getOne: (id) => api.get(`/members/${id}`),
  create: (data) => api.post('/members/', data), // Added slash
  update: (id, data) => api.put(`/members/${id}`, data),
  delete: (id) => api.delete(`/members/${id}`),
};

// Events API
export const eventAPI = {
  getAll: () => api.get('/events/'), // Added slash
  getOne: (id) => api.get(`/events/${id}`),
  create: (data) => api.post('/events/', data), // Added slash
  update: (id, data) => api.put(`/events/${id}`, data),
  delete: (id) => api.delete(`/events/${id}`),
};

// Attendance API
export const attendanceAPI = {
  getAll: () => api.get('/attendance/'), // Added slash
  create: (data) => api.post('/attendance/', data), // Added slash
};

// Programs API (Internally still /ministries)
export const ministryAPI = {
  getAll: () => api.get('/ministries/'), // Added slash
  getOne: (id) => api.get(`/ministries/${id}`),
  create: (data) => api.post('/ministries/', data), // Added slash
  update: (id, data) => api.put(`/ministries/${id}`, data),
  delete: (id) => api.delete(`/ministries/${id}`),
};

// Finance API
export const financeAPI = {
  getIncome: () => api.get('/finance/income'),
  getExpenses: () => api.get('/finance/expenses'),
  getSummary: () => api.get('/finance/summary'),
  createIncome: (data) => api.post('/finance/income', data),
  createExpense: (data) => api.post('/finance/expenses', data),
};

// Users API (Admin only)
export const userAPI = {
  getAll: () => api.get('/users/'), // Added slash
  create: (data) => api.post('/users/', data), // Added slash
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
};

// Announcements API
export const announcementAPI = {
  getAll: () => api.get('/announcements/'), // Added slash
  create: (data) => api.post('/announcements/', data), // Added slash
  update: (id, data) => api.put(`/announcements/${id}`, data),
  delete: (id) => api.delete(`/announcements/${id}`),
};

// Requests API
export const requestAPI = {
  getAll: () => api.get('/requests/'), // Added slash
  create: (data) => api.post('/requests/', data), // Added slash
  update: (id, data) => api.put(`/requests/${id}`, data),
  delete: (id) => api.delete(`/requests/${id}`),
};

// Audit Logs API
export const auditAPI = {
  getAll: () => api.get('/audit-logs/'), // Added slash
  export: () => api.get('/audit-logs/export'),
};

export default api;