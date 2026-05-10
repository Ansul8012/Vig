import { create } from 'zustand';
import { requestsAPI } from '@/lib/api';

const useRequestStore = create((set, get) => ({
  requests: [],
  isLoading: false,
  error: null,

  fetchRequests: async (params) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await requestsAPI.list(params);
      set({ requests: data?.requests || data || [], isLoading: false });
    } catch (err) {
      set({ error: err?.response?.data?.message || err.message, isLoading: false });
    }
  },

  fetchMyRequests: async () => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await requestsAPI.mine();
      set({ requests: data?.requests || data || [], isLoading: false });
    } catch (err) {
      set({ error: err?.response?.data?.message || err.message, isLoading: false });
    }
  },

  getPendingRequests: () => get().requests.filter((r) => r.status === 'pending'),
  getPendingIssueRequests: () => get().requests.filter((r) => r.status === 'pending' && r.type === 'issue'),
  getPendingReturnRequests: () => get().requests.filter((r) => r.status === 'pending' && r.type === 'return'),
  getStudentRequests: (studentId) =>
    get().requests.filter((r) => r.studentId === studentId && r.status === 'pending'),

  raiseIssueRequest: async (data) => {
    const { data: resp } = await requestsAPI.raiseIssue(data);
    const req = resp?.request || resp;
    set((s) => ({ requests: [...s.requests, req] }));
    return req;
  },

  raiseReturnRequest: async (data) => {
    const { data: resp } = await requestsAPI.raiseReturn(data);
    const req = resp?.request || resp;
    set((s) => ({ requests: [...s.requests, req] }));
    return req;
  },

  fulfillRequest: async (requestId) => {
    await requestsAPI.fulfill(requestId);
    set((s) => ({ requests: s.requests.filter((r) => (r._id || r.id) !== requestId) }));
  },

  cancelRequest: async (requestId) => {
    await requestsAPI.cancel(requestId);
    set((s) => ({ requests: s.requests.filter((r) => (r._id || r.id) !== requestId) }));
  },
}));

export default useRequestStore;
