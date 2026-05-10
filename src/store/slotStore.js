import { create } from 'zustand';
import { slotsAPI } from '@/lib/api';

const useSlotStore = create((set) => ({
  slots: [],
  myBooking: null,
  isLoading: false,
  error: null,

  fetchSlots: async () => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await slotsAPI.list();
      set({ slots: data?.slots || data || [], isLoading: false });
    } catch (err) {
      set({ error: err?.response?.data?.message || err.message, isLoading: false });
    }
  },

  fetchMyBooking: async () => {
    try {
      const { data } = await slotsAPI.myBooking();
      const booking = data?.booking || data?.bookings || data || null;
      set({ myBooking: Array.isArray(booking) ? booking[0] || null : booking });
    } catch {
      set({ myBooking: null });
    }
  },

  bookSlot: async (slotId) => {
    const { data } = await slotsAPI.book(slotId);
    set({ myBooking: data?.booking || data });
    return data?.booking || data;
  },

  cancelBooking: async (slotId) => {
    await slotsAPI.cancel(slotId);
    set({ myBooking: null });
  },
}));

export default useSlotStore;
