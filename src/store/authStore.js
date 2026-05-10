import { create } from 'zustand';
import { authAPI } from '@/lib/api';

const persistAuth = (token, user) => {
  localStorage.setItem('vigyaan_token', token);
  localStorage.setItem('vigyaan_user', JSON.stringify(user));
};

const handle = async (set, fn) => {
  set({ isLoading: true, error: null });
  try {
    const { data } = await fn();
    persistAuth(data.token, data.user);
    set({ user: data.user, token: data.token, isAuthenticated: true, isLoading: false });
    return { success: true, user: data.user };
  } catch (err) {
    const msg = err?.response?.data?.message || err.message || 'Request failed';
    set({ error: msg, isLoading: false });
    return { success: false, error: msg };
  }
};

const useAuthStore = create((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  // signup payload: { studentId, fullName, email, course, completionYear, qrId }
  studentSignup: (payload) => handle(set, () => authAPI.studentSignup(payload)),
  // login payload: { qrId }
  studentLogin:  (payload) => handle(set, () => authAPI.studentLogin(payload)),

  // signup payload: { staffId, fullName, email, department, qrId }
  adminSignup:   (payload) => handle(set, () => authAPI.adminSignup(payload)),
  // login payload: { qrId }
  adminLogin:    (payload) => handle(set, () => authAPI.adminLogin(payload)),

  refreshMe: async () => {
    try {
      const { data } = await authAPI.me();
      const user = data?.user || data;
      if (user) {
        localStorage.setItem('vigyaan_user', JSON.stringify(user));
        set({ user });
      }
      return user;
    } catch {
      return null;
    }
  },

  logout: () => {
    localStorage.removeItem('vigyaan_token');
    localStorage.removeItem('vigyaan_user');
    set({ user: null, token: null, isAuthenticated: false, error: null });
  },

  checkAuth: () => {
    const token = localStorage.getItem('vigyaan_token');
    const userStr = localStorage.getItem('vigyaan_user');
    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        set({ user, token, isAuthenticated: true, isLoading: false });
      } catch {
        set({ isLoading: false });
      }
    } else {
      set({ isLoading: false });
    }
  },

  clearError: () => set({ error: null }),
  setError: (error) => set({ error }),
}));

export default useAuthStore;
