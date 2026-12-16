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

export default api;
