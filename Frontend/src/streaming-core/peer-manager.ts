// Peer Manager - Plain TypeScript, không phụ thuộc React
// Quản lý tất cả peers và kết nối P2P
import { WebRTCEngine } from './webrtc-engine';
import { TorrentEngine } from './torrent-engine';
import { AudioEngine } from './audio-engine';
import { EventEmitter } from './events';
import type {
  PeerInfo,
  StreamConfig,
  AudioStreamSettings,
  StreamEvent,
} from '@/types/streaming';

export class PeerManager extends EventEmitter {
  private webrtcEngine: WebRTCEngine;
  private torrentEngine: TorrentEngine;
  private audioEngine: AudioEngine;
  private peers: Map<string, PeerInfo> = new Map();
  private roomId: string | null = null;
  private config: StreamConfig;

  constructor(config: StreamConfig) {
    super();
    this.config = config;
    
    this.webrtcEngine = new WebRTCEngine(config);
    this.torrentEngine = new TorrentEngine();
    this.audioEngine = new AudioEngine(config.audioSettings);

    this.setupEventForwarding();
  }

  private setupEventForwarding(): void {
    // Forward WebRTC events
    this.webrtcEngine.on('peer:connected', (data) => {
      this.emit('peer:connected', data);
    });

    this.webrtcEngine.on('peer:disconnected', (data) => {
      this.peers.delete(data.peerId);
      this.emit('peer:disconnected', data);
    });

    this.webrtcEngine.on('peer:stream-added', (data) => {
      this.emit('peer:stream-added', data);
    });

    this.webrtcEngine.on('peer:muted', (data) => {
      const peer = this.peers.get(data.peerId);
      if (peer) {
        peer.isMuted = true;
      }
      this.emit('peer:muted', data);
    });

    this.webrtcEngine.on('peer:unmuted', (data) => {
      const peer = this.peers.get(data.peerId);
      if (peer) {
        peer.isMuted = false;
      }
      this.emit('peer:unmuted', data);
    });

    // Forward Torrent events
    this.torrentEngine.on('torrent:ready', (data) => {
      this.emit('torrent:ready', data);
    });

    this.torrentEngine.on('torrent:error', (data) => {
      this.emit('torrent:error', data);
    });
  }

  async connect(roomId: string, userId: string): Promise<void> {
    this.roomId = roomId;

    try {
      // Initialize audio engine
      await this.audioEngine.initialize();

      // Initialize local stream
      const localStream = await this.webrtcEngine.initializeLocalStream();
      
      // Process audio stream with settings
      const processedStream = await this.audioEngine.processStream(localStream);
      
      // Initialize torrent engine
      this.torrentEngine.initialize();

      this.emit('connected', { roomId, userId });
    } catch (error) {
      console.error('Failed to connect:', error);
      this.emit('error', { error });
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    // Disconnect all peers
    this.peers.forEach((peer) => {
      this.webrtcEngine.disconnectPeer(peer.id);
    });

    // Cleanup engines
    this.audioEngine.cleanup();
    this.webrtcEngine.cleanup();
    this.torrentEngine.cleanup();

    this.peers.clear();
    this.roomId = null;

    this.emit('disconnected', {});
  }

  async addPeer(peerId: string, userId: string, infoHash?: string): Promise<void> {
    try {
      // Create WebRTC connection
      const pc = await this.webrtcEngine.createPeerConnection(peerId, userId);

      // Create offer
      const offer = await this.webrtcEngine.createOffer(peerId);

      // Add peer info
      const peerInfo: PeerInfo = {
        id: peerId,
        userId,
        infoHash,
        isConnected: false,
        isMuted: false,
        isVideoEnabled: false,
        isScreenSharing: false,
      };

      this.peers.set(peerId, peerInfo);

      // Emit offer for signaling
      this.emit('peer:offer', {
        peerId,
        userId,
        offer,
      });
    } catch (error) {
      console.error(`Failed to add peer ${peerId}:`, error);
      throw error;
    }
  }

  async handleOffer(peerId: string, userId: string, offer: RTCSessionDescriptionInit): Promise<void> {
    try {
      // Create connection if not exists
      if (!this.peers.has(peerId)) {
        await this.webrtcEngine.createPeerConnection(peerId, userId);
      }

      // Create answer
      const answer = await this.webrtcEngine.createAnswer(peerId, offer);

      // Emit answer for signaling
      this.emit('peer:answer', {
        peerId,
        userId,
        answer,
      });
    } catch (error) {
      console.error(`Failed to handle offer from ${peerId}:`, error);
      throw error;
    }
  }

  async handleAnswer(peerId: string, answer: RTCSessionDescriptionInit): Promise<void> {
    try {
      await this.webrtcEngine.setRemoteDescription(peerId, answer);
    } catch (error) {
      console.error(`Failed to handle answer from ${peerId}:`, error);
      throw error;
    }
  }

  async handleIceCandidate(peerId: string, candidate: RTCIceCandidateInit): Promise<void> {
    try {
      await this.webrtcEngine.addIceCandidate(peerId, candidate);
    } catch (error) {
      console.error(`Failed to handle ICE candidate from ${peerId}:`, error);
      throw error;
    }
  }

  async addTorrent(infoHash: string): Promise<void> {
    try {
      await this.torrentEngine.addTorrent(infoHash);
    } catch (error) {
      console.error(`Failed to add torrent ${infoHash}:`, error);
      throw error;
    }
  }

  mutePeer(peerId: string): void {
    this.webrtcEngine.mutePeer(peerId);
    const peer = this.peers.get(peerId);
    if (peer) {
      peer.isMuted = true;
    }
  }

  unmutePeer(peerId: string): void {
    this.webrtcEngine.unmutePeer(peerId);
    const peer = this.peers.get(peerId);
    if (peer) {
      peer.isMuted = false;
    }
  }

  removePeer(peerId: string): void {
    this.webrtcEngine.disconnectPeer(peerId);
    this.peers.delete(peerId);
  }

  getPeer(peerId: string): PeerInfo | undefined {
    return this.peers.get(peerId);
  }

  getAllPeers(): PeerInfo[] {
    return Array.from(this.peers.values());
  }

  updateAudioSettings(settings: Partial<AudioStreamSettings>): void {
    this.audioEngine.updateSettings(settings);
    this.config.audioSettings = { ...this.config.audioSettings, ...settings };
  }

  setKaraokeMode(enabled: boolean): void {
    this.audioEngine.setKaraokeMode(enabled);
  }
}

