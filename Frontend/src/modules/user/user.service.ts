// User Service - Xử lý user operations
import { apiService } from '@/services';
import { useUserStore } from '@/store';
import type { User } from '@/types';

export class UserService {
  async getUser(userId: string): Promise<User> {
    const response = await apiService.get<User>(`/users/${userId}`);
    
    if (response.success && response.data) {
      return response.data;
    }

    throw new Error(response.error || 'Failed to get user');
  }

  async followUser(userId: string): Promise<void> {
    const response = await apiService.post(`/users/${userId}/follow`);
    
    if (response.success) {
      useUserStore.getState().followUser(userId);
    } else {
      throw new Error(response.error || 'Failed to follow user');
    }
  }

  async unfollowUser(userId: string): Promise<void> {
    const response = await apiService.post(`/users/${userId}/unfollow`);
    
    if (response.success) {
      useUserStore.getState().unfollowUser(userId);
    } else {
      throw new Error(response.error || 'Failed to unfollow user');
    }
  }

  async removeFollower(userId: string): Promise<void> {
    // Only for supporters
    const response = await apiService.post(`/users/${userId}/remove-follower`);
    
    if (!response.success) {
      throw new Error(response.error || 'Failed to remove follower');
    }
  }

  async updateProfile(updates: Partial<User>): Promise<User> {
    const response = await apiService.put<User>('/users/me', updates);
    
    if (response.success && response.data) {
      useUserStore.getState().updateUser(response.data);
      return response.data;
    }

    throw new Error(response.error || 'Failed to update profile');
  }
}

export const userService = new UserService();

