// Streaming Core SDK - Entry point
// Plain TypeScript, không phụ thuộc React

export { PeerManager } from './peer-manager';
export { WebRTCEngine } from './webrtc-engine';
export { TorrentEngine } from './torrent-engine';
export { AudioEngine } from './audio-engine';
export { EventEmitter } from './events';

export type {
  PeerInfo,
  StreamConfig,
  AudioStreamSettings,
  StreamEvent,
  TorrentInfo,
  TorrentFile,
  PeerConnection,
  ConnectionStats,
} from '@/types/streaming';

