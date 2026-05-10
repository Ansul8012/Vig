import axios from 'axios';

/**
 * BACKEND BASE URL — Express server running on http://localhost:5002
 */
export const API_BASE_URL = 'http://localhost:5002/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('vigyaan_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-logout on 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('vigyaan_token');
      localStorage.removeItem('vigyaan_user');
      if (typeof window !== 'undefined') window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

/* =========================================================
   AUTH (QR-code based, no password)
     student signup: { studentId, fullName, email, course, completionYear, qrId }
     student login : { qrId }
     admin signup  : { staffId,  fullName, email, department,                 qrId }
     admin login   : { qrId }
   Returns: { token, user }
   ========================================================= */
export const authAPI = {
  studentSignup: (payload) => api.post('/auth/student/signup', payload),
  studentLogin: (payload) => api.post('/auth/student/login', payload),
  adminSignup: (payload) => api.post('/auth/admin/signup', payload),
  adminLogin: (payload) => api.post('/auth/admin/login', payload),
  me: () => api.get('/auth/me'),
};

/* ========= BOOKS ========= */
export const booksAPI = {
  getAll: () => api.get('/books'),
  getById: (id) => api.get(`/books/${id}`),
  search: (q) => api.get('/books/search', { params: { q } }),
  getByQr: (qrId) => api.get('/books/qr', { params: { qrId } }),
  create: (data) => api.post('/books', data),
  update: (id, data) => api.put(`/books/${id}`, data),
  remove: (id) => api.delete(`/books/${id}`),
};

/* ========= REQUESTS (issue/return) ========= */
export const requestsAPI = {
  list: (params) => api.get('/requests', { params }),     // ?status=pending&type=issue
  mine: () => api.get('/requests/mine'),
  raiseIssue: (data) => api.post('/requests/issue', data),     // { bookId }
  raiseReturn: (data) => api.post('/requests/return', data),   // { bookId }
  fulfill: (id, body = {}) => api.post(`/requests/${id}/fulfill`, body), // { months } for issue
  cancel: (id) => api.delete(`/requests/${id}`),
};

/* ========= STUDENTS (admin) ========= */
export const studentsAPI = {
  list: (params) => api.get('/admin/students', { params }), // ?search=&status=
  getOne: (id) => api.get(`/admin/students/${id}`),
  overdue: () => api.get('/admin/students/overdue'),
  deactivate: (id) => api.put(`/admin/students/${id}/deactivate`),
  reactivate: (id) => api.put(`/admin/students/${id}/reactivate`),
  remove: (id) => api.delete(`/admin/students/${id}`),
};

/* ========= SLOTS ========= */
export const slotsAPI = {
  list: () => api.get('/slots'),
  myBooking: () => api.get('/slots/mine'),
  book: (slotId) => api.post('/slots/book', { slotId }),
  cancel: (slotId) => api.post('/slots/cancel', { slotId }),
  adminByDate: (date) => api.get('/slots/admin', { params: { date } }),
};

/* ========= VIGYAAN (kiosk station, admin only) ========= */
export const vigyaanAPI = {
  status: () => api.get('/vigyaan/status'),
  open: () => api.post('/vigyaan/open'),
  close: (payload) => api.post('/vigyaan/close', payload),                 // { qrId }
  verifyStudentQr: (payload) => api.post('/vigyaan/verify-student', payload), // { qrId, requestId }
  verifyBookQr: (payload) => api.post('/vigyaan/verify-book', payload),       // { qrId, requestId }
  completeIssue: (payload) => api.post('/vigyaan/issue', payload),         // { requestId, months }
  completeReturn: (payload) => api.post('/vigyaan/return', payload),       // { requestId }
};

/* ========= AI ========= */
export const aiAPI = {
  chat: (message) => api.post('/ai/chat', { message }),
};

export default api;
