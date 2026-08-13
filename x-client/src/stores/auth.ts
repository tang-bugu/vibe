import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '../services/x-api';

interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  currentAccount: User | null;
  login: (user: User) => void;
  logout: () => void;
  setCurrentAccount: (user: User) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      user: null,
      currentAccount: null,

      login: (user: User) => {
        set({
          isAuthenticated: true,
          user,
          currentAccount: user,
        });
      },

      logout: () => {
        set({
          isAuthenticated: false,
          user: null,
          currentAccount: null,
        });
      },

      setCurrentAccount: (user: User) => {
        set({ currentAccount: user });
      },
    }),
    {
      name: 'x-auth-storage',
    },
  ),
);
