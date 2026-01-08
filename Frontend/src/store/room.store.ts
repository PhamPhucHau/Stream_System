// Room Store - Zustand store cho room state
import { create } from 'zustand';
import type { Room, RoomStatus } from '@/types';

interface RoomState {
  currentRoom: Room | null;
  status: RoomStatus;
  recentRooms: Room[];
  setCurrentRoom: (room: Room | null) => void;
  setStatus: (status: RoomStatus) => void;
  updateRoom: (updates: Partial<Room>) => void;
  addRecentRoom: (room: Room) => void;
  removeRecentRoom: (roomId: string) => void;
  clearRoom: () => void;
}

export const useRoomStore = create<RoomState>((set) => ({
  currentRoom: null,
  status: 'idle',
  recentRooms: [],

  setCurrentRoom: (room) => {
    set({ currentRoom: room });
    if (room) {
      // Add to recent rooms if not already there
      set((state) => {
        const exists = state.recentRooms.some((r) => r.id === room.id);
        if (exists) return state;
        return {
          recentRooms: [room, ...state.recentRooms].slice(0, 10), // Keep last 10
        };
      });
    }
  },

  setStatus: (status) => {
    set({ status });
  },

  updateRoom: (updates) => {
    set((state) => {
      if (!state.currentRoom) return state;
      return {
        currentRoom: { ...state.currentRoom, ...updates },
      };
    });
  },

  addRecentRoom: (room) => {
    set((state) => {
      const exists = state.recentRooms.some((r) => r.id === room.id);
      if (exists) return state;
      return {
        recentRooms: [room, ...state.recentRooms].slice(0, 10),
      };
    });
  },

  removeRecentRoom: (roomId) => {
    set((state) => ({
      recentRooms: state.recentRooms.filter((r) => r.id !== roomId),
    }));
  },

  clearRoom: () => {
    set({
      currentRoom: null,
      status: 'idle',
    });
  },
}));

