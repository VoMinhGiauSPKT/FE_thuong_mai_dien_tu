'use client';

import { create } from 'zustand';

interface ProfileComplaintsState {
  activeEventTitle: string | null;
  setActiveEventTitle: (title: string | null) => void;
}

export const useProfileComplaintsStore = create<ProfileComplaintsState>(
  (set) => ({
    activeEventTitle: null,
    setActiveEventTitle: (activeEventTitle) => set({ activeEventTitle }),
  }),
);
