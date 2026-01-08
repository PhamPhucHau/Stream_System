// WebRTC Engine - Plain TypeScript, không phụ thuộc React
import type { PeerConnection, ConnectionStats, StreamConfig } from '@/types/streaming';
import { EventEmitter } from './events';

export class WebRTCEngine extends EventEmitter {
  private connections: Map<string, PeerConnection> = new Map();
  private localStream: MediaStream | null = null;
  private config: StreamConfig;
  private iceServers: RTCConfiguration = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
    ],
  };

  constructor(config: StreamConfig) {
    super();
    this.config = config;
  }

  async initializeLocalStream(): Promise<MediaStream> {
    try {
      const constraints: MediaStreamConstraints = {
        audio: this.config.audio,
        video: this.config.video ? {
          width: { ideal: 1280 },
          height: { ideal: 720 },
        } : false,
      };

      this.localStream = await navigator.mediaDevices.getUserMedia(constraints);
      return this.localStream;
    } catch (error) {
      console.error('Failed to get user media:', error);
      throw error;
    }
  }

  async initializeScreenStream(): Promise<MediaStream> {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: this.config.audio,
      });
      return stream;
    } catch (error) {
      console.error('Failed to get display media:', error);
      throw error;
    }
  }

  async createPeerConnection(peerId: string, userId: string): Promise<RTCPeerConnection> {
    const pc = new RTCPeerConnection(this.iceServers);
    
    // Add local stream tracks
    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => {
        pc.addTrack(track, this.localStream!);
      });
    }

    // Handle ICE candidates
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        this.emit('ice-candidate', {
          peerId,
          userId,
          candidate: event.candidate,
        });
      }
    };

    // Handle connection state changes
    pc.onconnectionstatechange = () => {
      const state = pc.connectionState;
      this.emit('connection-state-change', {
        peerId,
        userId,
        state,
      });

      if (state === 'connected') {
        this.emit('peer:connected', { peerId, userId });
      } else if (state === 'disconnected' || state === 'failed') {
        this.emit('peer:disconnected', { peerId, userId });
      }
    };

    // Handle incoming stream
    pc.ontrack = (event) => {
      const stream = event.streams[0];
      this.emit('peer:stream-added', {
        peerId,
        userId,
        stream,
      });
    };

    // Create data channel for signaling
    const dataChannel = pc.createDataChannel('signaling', {
      ordered: true,
    });

    dataChannel.onopen = () => {
      this.emit('data-channel-open', { peerId, userId });
    };

    dataChannel.onmessage = (event) => {
      this.emit('data-channel-message', {
        peerId,
        userId,
        data: JSON.parse(event.data),
      });
    };

    // Store connection
    this.connections.set(peerId, {
      id: peerId,
      userId,
      connection: pc,
      dataChannel,
      stats: {
        bitrate: 0,
        latency: 0,
        packetLoss: 0,
        jitter: 0,
      },
    });

    // Start stats collection
    this.startStatsCollection(peerId);

    return pc;
  }

  async createOffer(peerId: string): Promise<RTCSessionDescriptionInit> {
    const connection = this.connections.get(peerId);
    if (!connection?.connection) {
      throw new Error(`No connection found for peer ${peerId}`);
    }

    const offer = await connection.connection.createOffer();
    await connection.connection.setLocalDescription(offer);
    return offer;
  }

  async createAnswer(peerId: string, offer: RTCSessionDescriptionInit): Promise<RTCSessionDescriptionInit> {
    const connection = this.connections.get(peerId);
    if (!connection?.connection) {
      throw new Error(`No connection found for peer ${peerId}`);
    }

    await connection.connection.setRemoteDescription(offer);
    const answer = await connection.connection.createAnswer();
    await connection.connection.setLocalDescription(answer);
    return answer;
  }

  async setRemoteDescription(peerId: string, description: RTCSessionDescriptionInit): Promise<void> {
    const connection = this.connections.get(peerId);
    if (!connection?.connection) {
      throw new Error(`No connection found for peer ${peerId}`);
    }

    await connection.connection.setRemoteDescription(description);
  }

  async addIceCandidate(peerId: string, candidate: RTCIceCandidateInit): Promise<void> {
    const connection = this.connections.get(peerId);
    if (!connection?.connection) {
      throw new Error(`No connection found for peer ${peerId}`);
    }

    await connection.connection.addIceCandidate(candidate);
  }

  private async startStatsCollection(peerId: string): Promise<void> {
    const connection = this.connections.get(peerId);
    if (!connection?.connection) {
      return;
    }

    setInterval(async () => {
      try {
        const stats = await connection.connection!.getStats();
        const connectionStats = this.parseStats(stats);
        
        if (connection.connection) {
          connection.stats = connectionStats;
          this.emit('connection:stats-updated', {
            peerId,
            stats: connectionStats,
          });
        }
      } catch (error) {
        console.error(`Failed to get stats for peer ${peerId}:`, error);
      }
    }, 5000); // Collect stats every 5 seconds
  }

  private parseStats(stats: RTCStatsReport): ConnectionStats {
    let bitrate = 0;
    let latency = 0;
    let packetLoss = 0;
    let jitter = 0;

    stats.forEach((report) => {
      if (report.type === 'inbound-rtp' && 'bytesReceived' in report) {
        bitrate = (report.bytesReceived as number) / 1000; // Convert to kbps
      }
      if (report.type === 'candidate-pair' && 'currentRoundTripTime' in report) {
        latency = (report.currentRoundTripTime as number) * 1000; // Convert to ms
      }
      if (report.type === 'inbound-rtp' && 'packetsLost' in report) {
        packetLoss = report.packetsLost as number;
      }
      if (report.type === 'inbound-rtp' && 'jitter' in report) {
        jitter = report.jitter as number;
      }
    });

    return {
      bitrate,
      latency,
      packetLoss,
      jitter,
    };
  }

  mutePeer(peerId: string): void {
    const connection = this.connections.get(peerId);
    if (connection?.connection && this.localStream) {
      this.localStream.getAudioTracks().forEach((track) => {
        track.enabled = false;
      });
      this.emit('peer:muted', { peerId });
    }
  }

  unmutePeer(peerId: string): void {
    const connection = this.connections.get(peerId);
    if (connection?.connection && this.localStream) {
      this.localStream.getAudioTracks().forEach((track) => {
        track.enabled = true;
      });
      this.emit('peer:unmuted', { peerId });
    }
  }

  disconnectPeer(peerId: string): void {
    const connection = this.connections.get(peerId);
    if (connection) {
      if (connection.dataChannel) {
        connection.dataChannel.close();
      }
      if (connection.connection) {
        connection.connection.close();
      }
      this.connections.delete(peerId);
      this.emit('peer:disconnected', { peerId, userId: connection.userId });
    }
  }

  cleanup(): void {
    // Close all connections
    this.connections.forEach((connection, peerId) => {
      this.disconnectPeer(peerId);
    });

    // Stop local stream
    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => {
        track.stop();
      });
      this.localStream = null;
    }

    this.removeAllListeners();
  }
}

