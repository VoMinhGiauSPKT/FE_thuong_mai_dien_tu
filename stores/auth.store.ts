import { create } from 'zustand';
import { setAccessToken } from '@/lib/token';
import { authService } from '@/services/auth.service';
import type { AuthUser, LoginPayload, RegisterPayload } from '@/types/auth';

interface AuthState {
  user: AuthUser | null;
  isInitialized: boolean;
  isLoading: boolean;
  initAuth: () => Promise<void>;
  login: (payload: LoginPayload) => Promise<AuthUser>;
  register: (payload: RegisterPayload) => Promise<AuthUser>;
  logout: () => Promise<void>;
  clearSession: () => void;
  setUser: (user: AuthUser | null) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isInitialized: false,
  isLoading: false,

  initAuth: async () => {
    if (get().isInitialized) return;

    set({ isLoading: true });
    try {
      const data = await authService.refreshSession();
      set({
        user: data?.user ?? null,
        isInitialized: true,
        isLoading: false,
      });
    } catch {
      set({
        user: null,
        isInitialized: true,
        isLoading: false,
      });
    }
  },

  login: async (payload) => {
    set({ isLoading: true });
    try {
      const data = await authService.login(payload);
      set({ user: data.user, isInitialized: true, isLoading: false });
      return data.user;
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  register: async (payload) => {
    set({ isLoading: true });
    try {
      const res = await authService.register(payload);
      set({ isLoading: false });
      return res.user;
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      await authService.logout();
    } finally {
      set({ user: null, isLoading: false });
    }
  },

  clearSession: () => {
    setAccessToken(null);
    set({ user: null, isLoading: false });
  },

  setUser: (user) => set({ user }),
}));
