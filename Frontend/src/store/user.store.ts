// User Store - Zustand store cho user state
import { create } from 'zustand';
import type { User } from '@/types';

interface UserState {
  user: User | null;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  updateUser: (updates: Partial<User>) => void;
  logout: () => void;
  followUser: (userId: string) => void;
  unfollowUser: (userId: string) => void;
}

export const useUserStore = create<UserState>((set) => ({
  user: null,
  isAuthenticated: false,

  setUser: (user) => {
    set({
      user,
      isAuthenticated: !!user,
    });
  },

  updateUser: (updates) => {
    set((state) => {
      if (!state.user) return state;
      return {
        user: { ...state.user, ...updates },
      };
    });
  },

  logout: () => {
    set({
      user: null,
      isAuthenticated: false,
    });
  },

  followUser: (userId) => {
    set((state) => {
      if (!state.user) return state;
      if (state.user.following.includes(userId)) return state;
      return {
        user: {
          ...state.user,
          following: [...state.user.following, userId],
        },
      };
    });
  },

  unfollowUser: (userId) => {
    set((state) => {
      if (!state.user) return state;
      return {
        user: {
          ...state.user,
          following: state.user.following.filter((id) => id !== userId),
        },
      };
    });
  },
}));

