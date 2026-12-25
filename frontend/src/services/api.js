import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

export const authAPI = {
  register: (payload) => api.post('/auth/register', payload),
  login: (payload) => api.post('/auth/login', payload),
};

export const doctorAPI = {
  getAll: (params = {}) => api.get('/doctors', { params }),
  getById: (id) => api.get(`/doctors/${id}`),
};

export const appointmentAPI = {
  create: (payload) => api.post('/appointments', payload),
  getAll: (params = {}) => api.get('/appointments', { params }),
  getById: (id) => api.get(`/appointments/${id}`),
  cancel: (id) => api.patch(`/appointments/${id}/cancel`),
};

export const patientAPI = {
  getProfile: (params = {}) => api.get('/patients/profile', { params }),
  updateProfile: (payload) => api.put('/patients/profile', payload),
};

export const medicalRecordAPI = {
  getAll: (params = {}) => api.get('/medical-records', { params }),
};

// Separate Axios instance strictly for Admin JWT-authenticated requests.
// Keeps admin Bearer tokens completely isolated from patient requests.
const ADMIN_TOKEN_KEY = 'medicare_admin_token';

const adminApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

adminApi.interceptors.request.use((config) => {
  const token = localStorage.getItem(ADMIN_TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const adminAPI = {
  login: (payload) => adminApi.post('/admin/auth/login', payload),
  getMe: () => adminApi.get('/admin/me'),
  getStats: () => adminApi.get('/admin/dashboard/stats'),
  getPatients: (params = {}) => adminApi.get('/admin/patients', { params }),
  getAppointments: (params = {}) => adminApi.get('/admin/appointments', { params }),
  updateAppointmentStatus: (id, status) =>
    adminApi.patch(`/admin/appointments/${id}/status`, { status }),
  getDoctors: () => adminApi.get('/admin/doctors'),
  createDoctor: (payload) => adminApi.post('/admin/doctors', payload),
  updateDoctor: (id, payload) => adminApi.put(`/admin/doctors/${id}`, payload),
  deleteDoctor: (id) => adminApi.delete(`/admin/doctors/${id}`),
  getMedicalRecords: () => adminApi.get('/admin/medical-records'),
};

export default api;
