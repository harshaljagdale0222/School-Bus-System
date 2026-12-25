import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sbms_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || error.message || 'Network error';
    if (error.response?.status === 401) {
      localStorage.removeItem('sbms_token');
      localStorage.removeItem('sbms_user');
    }
    return Promise.reject(new Error(message));
  }
);

export const checkSystemHealth = () => api.get('/health').then((r) => r.data);

// Auth
export const authAPI = {
  status: () => api.get('/auth/status').then((r) => r.data),
  register: (data) => api.post('/auth/register', data).then((r) => r.data),
  login: (data) => api.post('/auth/login', data).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
  updateAccount: (data) => api.put('/auth/account', data).then((r) => r.data),
};

// Master Data
export const studentsAPI = {
  getAll: (params) => api.get('/students', { params }).then((r) => r.data),
  getOne: (id) => api.get(`/students/${id}`).then((r) => r.data),
  create: (data) => api.post('/students', data).then((r) => r.data),
  update: (id, data) => api.put(`/students/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/students/${id}`).then((r) => r.data),
};

export const vehiclesAPI = {
  getAll: () => api.get('/vehicles').then((r) => r.data),
  create: (data) => api.post('/vehicles', data).then((r) => r.data),
  update: (id, data) => api.put(`/vehicles/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/vehicles/${id}`).then((r) => r.data),
};

export const routesAPI = {
  getAll: () => api.get('/routes').then((r) => r.data),
  create: (data) => api.post('/routes', data).then((r) => r.data),
  update: (id, data) => api.put(`/routes/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/routes/${id}`).then((r) => r.data),
};

export const stopsAPI = {
  getAll: (params) => api.get('/stops', { params }).then((r) => r.data),
  create: (data) => api.post('/stops', data).then((r) => r.data),
  update: (id, data) => api.put(`/stops/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/stops/${id}`).then((r) => r.data),
};

export const staffAPI = {
  getAll: (params) => api.get('/staff', { params }).then((r) => r.data),
  create: (data) => api.post('/staff', data).then((r) => r.data),
  update: (id, data) => api.put(`/staff/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/staff/${id}`).then((r) => r.data),
};

export const parentsAPI = {
  getAll: () => api.get('/parents').then((r) => r.data),
  create: (data) => api.post('/parents', data).then((r) => r.data),
  update: (id, data) => api.put(`/parents/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/parents/${id}`).then((r) => r.data),
};

// Operations
export const feesAPI = {
  getAll: (params) => api.get('/fees', { params }).then((r) => r.data),
  create: (data) => api.post('/fees', data).then((r) => r.data),
  remove: (id) => api.delete(`/fees/${id}`).then((r) => r.data),
};

export const tripsAPI = {
  getAll: () => api.get('/trips').then((r) => r.data),
  create: (data) => api.post('/trips', data).then((r) => r.data),
  remove: (id) => api.delete(`/trips/${id}`).then((r) => r.data),
};

export const fuelAPI = {
  getAll: () => api.get('/fuel-logs').then((r) => r.data),
  create: (data) => api.post('/fuel-logs', data).then((r) => r.data),
  remove: (id) => api.delete(`/fuel-logs/${id}`).then((r) => r.data),
};

export const maintenanceAPI = {
  getAll: () => api.get('/maintenance-logs').then((r) => r.data),
  create: (data) => api.post('/maintenance-logs', data).then((r) => r.data),
  remove: (id) => api.delete(`/maintenance-logs/${id}`).then((r) => r.data),
};

export const attendanceAPI = {
  getAll: (params) => api.get('/staff-attendance', { params }).then((r) => r.data),
  upsert: (data) => api.post('/staff-attendance', data).then((r) => r.data),
};

export const staffPaymentsAPI = {
  getAll: (params) => api.get('/staff-payments', { params }).then((r) => r.data),
  create: (data) => api.post('/staff-payments', data).then((r) => r.data),
  remove: (id) => api.delete(`/staff-payments/${id}`).then((r) => r.data),
};

export const invoicesAPI = {
  getAll: () => api.get('/invoices').then((r) => r.data),
  create: (data) => api.post('/invoices', data).then((r) => r.data),
  pay: (id, data) => api.patch(`/invoices/${id}/pay`, data).then((r) => r.data),
  remove: (id) => api.delete(`/invoices/${id}`).then((r) => r.data),
};

export const expensesAPI = {
  getAll: () => api.get('/expenses').then((r) => r.data),
  create: (data) => api.post('/expenses', data).then((r) => r.data),
  remove: (id) => api.delete(`/expenses/${id}`).then((r) => r.data),
};

export const complaintsAPI = {
  getAll: () => api.get('/complaints').then((r) => r.data),
  create: (data) => api.post('/complaints', data).then((r) => r.data),
  update: (id, data) => api.put(`/complaints/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/complaints/${id}`).then((r) => r.data),
};

export const dashboardAPI = {
  summary: (params) => api.get('/dashboard/summary', { params }).then((r) => r.data),
  charts: () => api.get('/dashboard/charts').then((r) => r.data),
};

export const reportsAPI = {
  get: (type, params) => api.get(`/reports/${type}`, { params }).then((r) => r.data),
};

export const settingsAPI = {
  get: () => api.get('/settings').then((r) => r.data),
  update: (data) => api.put('/settings', data).then((r) => r.data),
};

export const seedAPI = {
  seed: () => api.post('/seed').then((r) => r.data),
  clear: () => api.delete('/seed').then((r) => r.data),
};

export default api;
