// Room Service - Xử lý room operations
import { apiService } from '@/services';
import { useRoomStore } from '@/store';
import type { Room, RoomPermissions, RoomLevel } from '@/types';

export class RoomService {
  async createRoom(data: {
    name: string;
    description?: string;
    languages: string[];
    level: RoomLevel;
    maxParticipants: number;
    permissions: RoomPermissions;
  }): Promise<Room> {
    const response = await apiService.post<Room>('/rooms', data);
    
    if (response.success && response.data) {
      useRoomStore.getState().setCurrentRoom(response.data);
      return response.data;
    }

    throw new Error(response.error || 'Failed to create room');
  }

  async joinRoom(roomId: string): Promise<Room> {
    const response = await apiService.post<Room>(`/rooms/${roomId}/join`);
    
    if (response.success && response.data) {
      useRoomStore.getState().setCurrentRoom(response.data);
      return response.data;
    }

    throw new Error(response.error || 'Failed to join room');
  }

  async leaveRoom(roomId: string): Promise<void> {
    try {
      await apiService.post(`/rooms/${roomId}/leave`);
    } catch (error) {
      console.error('Leave room error:', error);
    } finally {
      useRoomStore.getState().clearRoom();
    }
  }

  async getRoom(roomId: string): Promise<Room> {
    const response = await apiService.get<Room>(`/rooms/${roomId}`);
    
    if (response.success && response.data) {
      return response.data;
    }

    throw new Error(response.error || 'Failed to get room');
  }

  async listRooms(params?: {
    languages?: string[];
    level?: RoomLevel;
    search?: string;
  }): Promise<Room[]> {
    // If search is provided, use search endpoint
    if (params?.search) {
      const response = await apiService.get<Room[]>('/rooms/search', { q: params.search });
      if (response.success && response.data) {
        return response.data;
      }
      throw new Error(response.error || 'Failed to search rooms');
    }
    
    // Otherwise use list endpoint with filters
    const queryParams: Record<string, unknown> = {};
    if (params?.languages) queryParams.languages = params.languages;
    if (params?.level) queryParams.level = params.level;
    
    const response = await apiService.get<Room[]>('/rooms', queryParams);
    
    if (response.success && response.data) {
      return response.data;
    }

    throw new Error(response.error || 'Failed to list rooms');
  }

  async updateRoom(roomId: string, updates: Partial<Room>): Promise<Room> {
    const response = await apiService.put<Room>(`/rooms/${roomId}`, updates);
    
    if (response.success && response.data) {
      useRoomStore.getState().updateRoom(response.data);
      return response.data;
    }

    throw new Error(response.error || 'Failed to update room');
  }

  async kickUser(roomId: string, userId: string): Promise<void> {
    const response = await apiService.post(`/rooms/${roomId}/kick`, { userId });
    
    if (!response.success) {
      throw new Error(response.error || 'Failed to kick user');
    }
  }

  async blockUser(roomId: string, userId: string): Promise<void> {
    const response = await apiService.post(`/rooms/${roomId}/block`, { userId });
    
    if (!response.success) {
      throw new Error(response.error || 'Failed to block user');
    }
  }
}

export const roomService = new RoomService();

