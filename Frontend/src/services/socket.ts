// Socket Service - WebSocket client với auto-reconnect và backoff
import { io, Socket } from 'socket.io-client';
import type { SocketEvent, SocketMessage } from '@/types';
import { logger } from './logger';

type SocketEventHandler<T = unknown> = (data: T) => void;

class SocketService {
  private socket: Socket | null = null;
  private url: string;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 10;
  private reconnectDelay = 1000;
  private maxReconnectDelay = 30000;
  private heartbeatInterval: NodeJS.Timeout | null = null;
  private eventHandlers: Map<SocketEvent, Set<SocketEventHandler>> = new Map();
  private isConnected = false;

  constructor(url: string = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3001') {
    this.url = url;
  }

  connect(token?: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.socket?.connected) {
        resolve();
        return;
      }

      const options: Record<string, unknown> = {
        transports: ['websocket'],
        reconnection: false, // Manual reconnection
        autoConnect: true,
      };

      if (token) {
        options.auth = { token };
      }

      this.socket = io(this.url, options);

      this.socket.on('connect', () => {
        logger.info('Socket connected', { socketId: this.socket?.id });
        this.isConnected = true;
        this.reconnectAttempts = 0;
        this.startHeartbeat();
        resolve();
      });

      this.socket.on('disconnect', (reason) => {
        logger.warn('Socket disconnected', { reason });
        this.isConnected = false;
        this.stopHeartbeat();
        
        if (reason === 'io server disconnect') {
          // Server disconnected, try to reconnect
          this.socket?.connect();
        } else {
          // Client disconnected, attempt reconnect with backoff
          this.attemptReconnect();
        }
      });

      this.socket.on('connect_error', (error) => {
        logger.error('Socket connection error', {}, error);
        this.isConnected = false;
        this.attemptReconnect();
        reject(error);
      });

      // Setup existing event handlers
      this.setupEventHandlers();

      // Handle custom events
      this.socket.onAny((event, ...args) => {
        const handlers = this.eventHandlers.get(event as SocketEvent);
        if (handlers) {
          handlers.forEach((handler) => {
            try {
              handler(args[0]);
            } catch (error) {
              logger.error(`Error in socket event handler for ${event}`, {}, error as Error);
            }
          });
        }
      });
    });
  }

  private attemptReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      logger.error('Max reconnection attempts reached');
      return;
    }

    const delay = Math.min(
      this.reconnectDelay * Math.pow(2, this.reconnectAttempts),
      this.maxReconnectDelay
    );

    setTimeout(() => {
      this.reconnectAttempts++;
      logger.info(`Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
      this.socket?.connect();
    }, delay);
  }

  private startHeartbeat(): void {
    this.stopHeartbeat();
    this.heartbeatInterval = setInterval(() => {
      if (this.socket?.connected) {
        this.socket.emit('ping', { timestamp: Date.now() });
      }
    }, 30000); // Send heartbeat every 30 seconds
  }

  private stopHeartbeat(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  private setupEventHandlers(): void {
    // Setup handlers for all registered events
    this.eventHandlers.forEach((handlers, event) => {
      handlers.forEach((handler) => {
        this.socket?.on(event, handler);
      });
    });
  }

  on<T = unknown>(event: SocketEvent, handler: SocketEventHandler<T>): void {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, new Set());
    }
    this.eventHandlers.get(event)!.add(handler as SocketEventHandler);

    // If socket is already connected, register immediately
    if (this.socket?.connected) {
      this.socket.on(event, handler);
    }
  }

  off<T = unknown>(event: SocketEvent, handler: SocketEventHandler<T>): void {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      handlers.delete(handler as SocketEventHandler);
    }

    if (this.socket) {
      this.socket.off(event, handler);
    }
  }

  emit(event: string, data?: unknown): void {
    if (!this.socket?.connected) {
      logger.warn('Socket not connected, cannot emit', { event });
      return;
    }

    this.socket.emit(event, data);
  }

  disconnect(): void {
    this.stopHeartbeat();
    this.eventHandlers.clear();
    
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }

    this.isConnected = false;
    this.reconnectAttempts = 0;
  }

  get connected(): boolean {
    return this.isConnected && this.socket?.connected === true;
  }

  get socketId(): string | undefined {
    return this.socket?.id;
  }
}

export const socketService = new SocketService();

