// Streaming Core types - không phụ thuộc React

export interface TorrentInfo {
  infoHash: string;
  name: string;
  length: number;
  files: TorrentFile[];
}

export interface TorrentFile {
  name: string;
  path: string;
  length: number;
}

export interface PeerConnection {
  id: string;
  userId: string;
  connection: RTCPeerConnection | null;
  dataChannel: RTCDataChannel | null;
  stream?: MediaStream;
  stats: ConnectionStats;
}

export interface ConnectionStats {
  bitrate: number;
  latency: number;
  packetLoss: number;
  jitter: number;
}

export interface StreamConfig {
  audio: boolean;
  video: boolean;
  screen: boolean;
  audioSettings: AudioStreamSettings;
}

export interface AudioStreamSettings {
  noiseRemoval: boolean;
  autoGainControl: boolean;
  echoCancellation: boolean;
  karaokeMode: boolean;
}

export type StreamEventType =
  | 'peer:connected'
  | 'peer:disconnected'
  | 'peer:stream-added'
  | 'peer:stream-removed'
  | 'peer:muted'
  | 'peer:unmuted'
  | 'torrent:ready'
  | 'torrent:error'
  | 'connection:stats-updated';

export interface StreamEvent {
  type: StreamEventType;
  peerId?: string;
  userId?: string;
  stream?: MediaStream;
  data?: unknown;
  error?: Error;
}

