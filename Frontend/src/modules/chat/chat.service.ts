// Chat Service - Xử lý chat messages
import { socketService } from '@/services';
import type { ChatMessage } from '@/types';

export class ChatService {
  private messageHandlers: Set<(message: ChatMessage) => void> = new Set();

  initialize(roomId: string): void {
    socketService.on('chat:message', (data: ChatMessage) => {
      this.messageHandlers.forEach((handler) => handler(data));
    });

    socketService.on('chat:image', (data: ChatMessage) => {
      this.messageHandlers.forEach((handler) => handler(data));
    });
  }

  sendMessage(roomId: string, content: string): void {
    socketService.emit('chat:message', {
      roomId,
      content,
    });
  }

  sendImage(roomId: string, imageUrl: string): void {
    socketService.emit('chat:image', {
      roomId,
      imageUrl,
    });
  }

  onMessage(handler: (message: ChatMessage) => void): () => void {
    this.messageHandlers.add(handler);
    return () => {
      this.messageHandlers.delete(handler);
    };
  }

  cleanup(): void {
    this.messageHandlers.clear();
    socketService.off('chat:message', () => {});
    socketService.off('chat:image', () => {});
  }
}

export const chatService = new ChatService();

