'use client';

import { create } from 'zustand';

interface AdminComplaintsState {
  activeComplaintLabel: string | null;
  setActiveComplaintLabel: (label: string | null) => void;
}

export const useAdminComplaintsStore = create<AdminComplaintsState>(
  (set) => ({
    activeComplaintLabel: null,
    setActiveComplaintLabel: (activeComplaintLabel) =>
      set({ activeComplaintLabel }),
  }),
);
