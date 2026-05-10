import { create } from 'zustand';
import { studentsAPI } from '@/lib/api';

const useStudentStore = create((set) => ({
  students: [],
  overdueReturns: [],
  isLoading: false,
  error: null,

  fetchStudents: async (params) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await studentsAPI.list(params);
      set({ students: data?.students || data || [], isLoading: false });
    } catch (err) {
      set({ error: err?.response?.data?.message || err.message, isLoading: false });
    }
  },

  fetchOverdueReturns: async () => {
    try {
      const { data } = await studentsAPI.overdue();
      set({ overdueReturns: data?.overdue || data?.students || data || [] });
    } catch {
      set({ overdueReturns: [] });
    }
  },

  deactivateStudent: async (id) => {
    const { data } = await studentsAPI.deactivate(id);
    const updated = data?.student || data;
    set((s) => ({
      students: s.students.map((st) =>
        (st._id || st.id) === id ? { ...st, ...updated, status: 'inactive' } : st
      ),
    }));
  },

  reactivateStudent: async (id) => {
    const { data } = await studentsAPI.reactivate(id);
    const updated = data?.student || data;
    set((s) => ({
      students: s.students.map((st) =>
        (st._id || st.id) === id ? { ...st, ...updated, status: 'active' } : st
      ),
    }));
  },
}));

export default useStudentStore;
