// Streaming Service - Bridge giữa React và Streaming Core
import { PeerManager } from '@/streaming-core';
import { socketService } from '@/services';
import type { StreamConfig, AudioStreamSettings } from '@/types/streaming';

export class StreamingService {
  private peerManager: PeerManager | null = null;
  private roomId: string | null = null;
  private userId: string | null = null;

  async initialize(config: StreamConfig, roomId: string, userId: string): Promise<void> {
    this.roomId = roomId;
    this.userId = userId;

    this.peerManager = new PeerManager(config);

    // Setup event handlers
    this.setupEventHandlers();

    // Connect to room
    await this.peerManager.connect(roomId, userId);

    // Setup socket events for signaling
    this.setupSocketEvents();
  }

  private setupEventHandlers(): void {
    if (!this.peerManager) return;

    this.peerManager.on('peer:offer', ({ peerId, userId, offer }) => {
      socketService.emit('stream:offer', {
        roomId: this.roomId,
        peerId,
        userId,
        offer,
      });
    });

    this.peerManager.on('peer:answer', ({ peerId, userId, answer }) => {
      socketService.emit('stream:answer', {
        roomId: this.roomId,
        peerId,
        userId,
        answer,
      });
    });

    this.peerManager.on('ice-candidate', ({ peerId, userId, candidate }) => {
      socketService.emit('stream:ice-candidate', {
        roomId: this.roomId,
        peerId,
        userId,
        candidate,
      });
    });
  }

  private setupSocketEvents(): void {
    socketService.on('stream:offer', async ({ peerId, userId, offer }) => {
      if (this.peerManager && peerId !== this.userId) {
        await this.peerManager.handleOffer(peerId, userId, offer);
      }
    });

    socketService.on('stream:answer', async ({ peerId, answer }) => {
      if (this.peerManager) {
        await this.peerManager.handleAnswer(peerId, answer);
      }
    });

    socketService.on('stream:ice-candidate', async ({ peerId, candidate }) => {
      if (this.peerManager) {
        await this.peerManager.handleIceCandidate(peerId, candidate);
      }
    });

    socketService.on('room:user-joined', async ({ userId, infoHash }) => {
      if (this.peerManager && userId !== this.userId) {
        await this.peerManager.addPeer(`peer-${userId}`, userId, infoHash);
      }
    });

    socketService.on('room:user-left', ({ userId }) => {
      if (this.peerManager) {
        this.peerManager.removePeer(`peer-${userId}`);
      }
    });
  }

  async disconnect(): Promise<void> {
    if (this.peerManager) {
      await this.peerManager.disconnect();
      this.peerManager = null;
    }

    this.roomId = null;
    this.userId = null;
  }

  mutePeer(peerId: string): void {
    this.peerManager?.mutePeer(peerId);
  }

  unmutePeer(peerId: string): void {
    this.peerManager?.unmutePeer(peerId);
  }

  updateAudioSettings(settings: Partial<AudioStreamSettings>): void {
    this.peerManager?.updateAudioSettings(settings);
  }

  setKaraokeMode(enabled: boolean): void {
    this.peerManager?.setKaraokeMode(enabled);
  }

  getPeerManager(): PeerManager | null {
    return this.peerManager;
  }
}

export const streamingService = new StreamingService();

