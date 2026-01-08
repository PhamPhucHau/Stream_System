// Auth Service - Xử lý authentication
import { apiService } from '@/services';
import { useUserStore } from '@/store';
import type { User } from '@/types';


export class AuthService {
  private createMockUser(): User {
    return {
      id: 'mock-user-1',
      name: 'Mock User',
      email: 'mock@example.com',
      avatar: 'https://via.placeholder.com/150',
      isVerified: true,
      role: 'user',
      language: 'en',
      level: 'intermediate',
      followers: [],
      following: [],
    };
  }

  private useMockAuth(): User {
    const mockUser = this.createMockUser();
    useUserStore.getState().setUser(mockUser);
    apiService.setAuthToken('mock-token-dev');
    console.warn('Using mock authentication (backend not available)');
    return mockUser;
  }

  /**
   * Login with Google ID Token
   * Flow chuẩn: Frontend nhận ID Token từ Google → Gửi lên Backend → Backend verify
   */
  async loginWithGoogle(idToken: string): Promise<User> {
    try {
      // Gửi Google ID Token lên backend để verify
      const response = await apiService.post<{ token: string; user: User }>('/auth/google', {
        idToken, // Google ID Token (JWT từ Google)
      });
      
      if (response.success && response.data) {
        const data = response.data;
        useUserStore.getState().setUser(data.user);
        apiService.setAuthToken(data.token); // Lưu JWT của hệ thống
        return data.user;
      }

      throw new Error(response.error || 'Login failed');
    } catch (error) {
      throw error;
    }
  }

  async logout(): Promise<void> {
    try {
      await apiService.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      useUserStore.getState().logout();
      apiService.removeAuthToken();
    }
  }

  async refreshToken(): Promise<string> {
    const response = await apiService.post<{ token: string }>('/auth/refresh');
    
    if (response.success && response.data) {
      const data = response.data as { token: string };
      apiService.setAuthToken(data.token);
      return data.token;
    }

    throw new Error(response.error || 'Token refresh failed');
  }

  async verifyToken(): Promise<boolean> {
    try {
      const response = await apiService.get<User>('/auth/verify');
      if (response.success && response.data) {
        useUserStore.getState().setUser(response.data);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }
}

export const authService = new AuthService();

