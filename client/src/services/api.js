import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('aw_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('aw_token');
      localStorage.removeItem('aw_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ===== AUTH =====
export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.patch('/auth/profile', data),
  changePassword: (data) => api.patch('/auth/change-password', data),
};

// ===== FAMILY =====
export const familyService = {
  getAll: () => api.get('/family'),
  getOne: (id) => api.get(`/family/${id}`),
  create: (data) => api.post('/family', data),
  update: (id, data) => api.put(`/family/${id}`, data),
  delete: (id) => api.delete(`/family/${id}`),
};

// ===== HOSPITALS =====
export const hospitalService = {
  getAll: () => api.get('/hospitals'),
  search: (q) => api.get('/hospitals/search', { params: { q } }),
  osmSearch: (q) => api.get('/hospitals/osm-search', { params: { q } }),
  getOne: (id) => api.get(`/hospitals/${id}`),
  create: (data) => api.post('/hospitals', data),
  update: (id, data) => api.put(`/hospitals/${id}`, data),
  delete: (id) => api.delete(`/hospitals/${id}`),
};

// ===== DOCUMENTS =====
export const documentService = {
  getAll: () => api.get('/documents'),
  getOne: (id) => api.get(`/documents/${id}`),
  getOCR: (id) => api.get(`/documents/${id}/ocr`),
  upload: (formData) => api.post('/documents', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, data) => api.put(`/documents/${id}`, data),
  delete: (id) => api.delete(`/documents/${id}`),
};

// ===== EXPENSES =====
export const expenseService = {
  getAll: () => api.get('/expenses'),
  getOne: (id) => api.get(`/expenses/${id}`),
  create: (data) => api.post('/expenses', data),
  update: (id, data) => api.put(`/expenses/${id}`, data),
  delete: (id) => api.delete(`/expenses/${id}`),
};

// ===== DISEASES / FOLDERS =====
export const diseaseService = {
  getAll: () => api.get('/diseases'),
  getOne: (id) => api.get(`/diseases/${id}`),
  create: (data) => api.post('/diseases', data),
  update: (id, data) => api.put(`/diseases/${id}`, data),
  delete: (id) => api.delete(`/diseases/${id}`),
};

// ===== MEDICAL RECORDS (folder-based flow) =====
export const medicalRecordService = {
  // Direct submit with optional file
  submit: (formData) => api.post('/medical-records/submit', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  // Get full timeline for a folder
  getFolderTimeline: (folder_id) => api.get(`/medical-records/folder/${folder_id}`),
  // Get all folders with summary counts
  getFoldersSummary: () => api.get('/medical-records/folders-summary'),
};

// ===== MEDICINE REMINDERS =====
export const reminderService = {
  getAll: () => api.get('/reminders'),
  create: (data) => api.post('/reminders', data),
  update: (id, data) => api.put(`/reminders/${id}`, data),
  delete: (id) => api.delete(`/reminders/${id}`),
};

// ===== INSURANCE =====
export const insuranceService = {
  getAll: () => api.get('/insurance'),
  searchProviders: (q) => api.get('/insurance/providers', { params: { q } }),
  create: (data) => api.post('/insurance', data),
  update: (id, data) => api.put(`/insurance/${id}`, data),
  delete: (id) => api.delete(`/insurance/${id}`),
  uploadDoc: (id, formData) => api.post(`/insurance/${id}/documents`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deleteDoc: (id, idx) => api.delete(`/insurance/${id}/documents/${idx}`),
};

// ===== GOVT SCHEMES =====
export const govtSchemeService = {
  getAll: () => api.get('/govt-schemes'),
  create: (data) => api.post('/govt-schemes', data),
  update: (id, data) => api.put(`/govt-schemes/${id}`, data),
  delete: (id) => api.delete(`/govt-schemes/${id}`),
};

// ===== EMERGENCY CONTACTS =====
export const emergencyContactService = {
  getAll: () => api.get('/emergency-contacts'),
  create: (data) => api.post('/emergency-contacts', data),
  update: (id, data) => api.put(`/emergency-contacts/${id}`, data),
  delete: (id) => api.delete(`/emergency-contacts/${id}`),
};

// ===== ADMIN =====
export const adminService = {
  getStats: () => api.get('/admin/stats'),
  getAllUsers: (params) => api.get('/admin/users', { params }),
  getDeletedUsers: () => api.get('/admin/users?deleted=true'),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  restoreUser: (id) => api.patch(`/admin/users/restore/${id}`),
  getDataView: (resource, params) => api.get(`/admin/data/${resource}`, { params }),
  getFolderDetail: (id) => api.get(`/admin/data/folders/${id}`),
  getUserDetail: (id) => api.get(`/admin/users/${id}/profile`),
  deleteRecord: (resource, id) => api.delete(`/admin/data/${resource}/${id}`),
  restoreRecord: (resource, id) => api.patch(`/admin/data/${resource}/restore/${id}`),
  hardDeleteRecord: (resource, id) => api.delete(`/admin/data/${resource}/${id}/hard`),
  getTrash: () => api.get('/admin/trash'),
  getLogs: (params) => api.get('/admin/logs', { params }),
};

export default api;
