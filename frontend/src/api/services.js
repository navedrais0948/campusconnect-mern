import api from './client';

export const healthApi = {
  check: () => api.get('/health'),
};

export const authApi = {
  register: (payload) => api.post('/auth/register', payload),
  login: (payload) => api.post('/auth/login', payload),
  adminLogin: (payload) => api.post('/auth/admin/login', payload),
  me: () => api.get('/auth/me'),
  updateProfile: (payload) => api.put('/auth/profile', payload),
  changePassword: (payload) => api.put('/auth/password', payload),
};

export const eventsApi = {
  list: (params = {}) => api.get('/events', { params }),
  getById: (id) => api.get(`/events/${id}`),
  create: (payload) => api.post('/events', payload),
  update: (id, payload) => api.put(`/events/${id}`, payload),
  remove: (id) => api.delete(`/events/${id}`),
  registrations: (id, params = {}) => api.get(`/events/${id}/registrations`, { params }),
};

export const registrationsApi = {
  register: (eventId) => api.post(`/registrations/${eventId}`),
  myList: (params = {}) => api.get('/registrations/my', { params }),
  cancel: (registrationId) => api.delete(`/registrations/${registrationId}`),
};

export const announcementsApi = {
  list: (params = {}) => api.get('/announcements', { params }),
  getById: (id) => api.get(`/announcements/${id}`),
  create: (payload) => api.post('/announcements', payload),
  update: (id, payload) => api.put(`/announcements/${id}`, payload),
  remove: (id) => api.delete(`/announcements/${id}`),
};

export const adminApi = {
  stats: () => api.get('/admin/stats'),
  students: (params = {}) => api.get('/admin/students', { params }),
  studentRegistrations: (id) => api.get(`/admin/students/${id}/registrations`),
};
