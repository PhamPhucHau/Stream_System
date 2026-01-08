// Common types
export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;

// User types
export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  isVerified: boolean;
  role: 'user' | 'admin' | 'supporter';
  language: string;
  level: 'beginner' | 'intermediate' | 'upper-intermediate' | 'advanced' | 'any';
  followers: string[];
  following: string[];
}

// Room types
export type RoomStatus = 'idle' | 'connecting' | 'connected' | 'disconnected' | 'error';
export type RoomLevel = 'any' | 'beginner' | 'intermediate' | 'upper-intermediate' | 'advanced';

export interface Room {
  id: string;
  name: string;
  description?: string;
  languages: string[];
  level: RoomLevel;
  maxParticipants: number;
  currentParticipants: number;
  participants: string[]; // User IDs
  ownerId: string;
  permissions: RoomPermissions;
  createdAt: string;
  updatedAt: string;
  isFull: boolean;
}

export interface RoomPermissions {
  allowMic: boolean;
  allowScreenShare: boolean;
  allowChat: boolean;
  allowImageUpload: boolean;
}

// Chat types
export interface ChatMessage {
  id: string;
  roomId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  type: 'text' | 'image' | 'system';
  imageUrl?: string;
  timestamp: number;
}

// Streaming types
export interface PeerInfo {
  id: string;
  userId: string;
  infoHash?: string;
  isConnected: boolean;
  isMuted: boolean;
  isVideoEnabled: boolean;
  isScreenSharing: boolean;
}

export interface StreamStats {
  peerId: string;
  bitrate: number;
  latency: number;
  packetLoss: number;
  quality: 'low' | 'medium' | 'high';
}

// Audio settings
export interface AudioSettings {
  noiseRemoval: boolean; // Krisp
  autoGainControl: boolean; // AGC
  echoCancellation: boolean; // AEC
  karaokeMode: boolean;
  keepSettings: boolean;
  autoEnable: boolean;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Socket event types
export type SocketEvent =
  | 'room:joined'
  | 'room:left'
  | 'room:user-joined'
  | 'room:user-left'
  | 'room:updated'
  | 'chat:message'
  | 'chat:image'
  | 'stream:peer-connected'
  | 'stream:peer-disconnected'
  | 'stream:peer-muted'
  | 'stream:peer-unmuted'
  | 'error';

export interface SocketMessage<T = unknown> {
  event: SocketEvent;
  data: T;
  timestamp: number;
}

