import { create } from 'zustand';
import { vigyaanAPI } from '@/lib/api';

const useVigyaanStore = create((set) => ({
  isOpen: false,
  isLoading: false,
  error: null,

  fetchStatus: async () => {
    try {
      const { data } = await vigyaanAPI.status();
      set({ isOpen: !!(data?.isOpen ?? data?.open) });
    } catch {
      // ignore
    }
  },

  openVigyaan: async () => {
    try {
      await vigyaanAPI.open();
    } catch (err) {
      console.warn('vigyaan open API failed', err?.message);
    }
    set({ isOpen: true });
  },

  // qrId: admin's QR text (scanned to authorize closing the kiosk)
  closeVigyaan: async (qrId) => {
    try {
      await vigyaanAPI.close({ qrId });
    } catch (err) {
      console.warn('vigyaan close API failed', err?.message);
    }
    set({ isOpen: false });
  },

  forceClose: () => set({ isOpen: false }),
}));

export default useVigyaanStore;
