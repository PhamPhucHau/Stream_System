// UI Store - Zustand store cho UI state
import { create } from 'zustand';

interface UIState {
  sidebarOpen: boolean;
  chatOpen: boolean;
  settingsOpen: boolean;
  theme: 'light' | 'dark';
  language: string;
  notifications: Notification[];
  toggleSidebar: () => void;
  toggleChat: () => void;
  toggleSettings: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
  setLanguage: (language: string) => void;
  addNotification: (notification: Notification) => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;
}

interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  message: string;
  timestamp: number;
  duration?: number;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: false,
  chatOpen: true,
  settingsOpen: false,
  theme: 'light',
  language: 'en',
  notifications: [],

  toggleSidebar: () => {
    set((state) => ({ sidebarOpen: !state.sidebarOpen }));
  },

  toggleChat: () => {
    set((state) => ({ chatOpen: !state.chatOpen }));
  },

  toggleSettings: () => {
    set((state) => ({ settingsOpen: !state.settingsOpen }));
  },

  setTheme: (theme) => {
    set({ theme });
    localStorage.setItem('theme', theme);
  },

  setLanguage: (language) => {
    set({ language });
    localStorage.setItem('language', language);
  },

  addNotification: (notification) => {
    set((state) => ({
      notifications: [...state.notifications, notification],
    }));

    // Auto remove after duration
    if (notification.duration) {
      setTimeout(() => {
        set((state) => ({
          notifications: state.notifications.filter((n) => n.id !== notification.id),
        }));
      }, notification.duration);
    }
  },

  removeNotification: (id) => {
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    }));
  },

  clearNotifications: () => {
    set({ notifications: [] });
  },
}));

