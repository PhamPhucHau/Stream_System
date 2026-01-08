// useStreaming Hook - Quản lý streaming lifecycle
import { useEffect, useRef, useState } from 'react';
import { streamingService } from '@/modules/streaming';
import { metricsService } from '@/services';
import type { StreamConfig, AudioStreamSettings } from '@/types/streaming';

export const useStreaming = (roomId: string | null, userId: string | null) => {
  const [isConnected, setIsConnected] = useState(false);
  const [peers, setPeers] = useState<string[]>([]);
  const localStreamRef = useRef<MediaStream | null>(null);
  const peerStreamsRef = useRef<Map<string, MediaStream>>(new Map());

  useEffect(() => {
    if (!roomId || !userId) return;

    const initialize = async () => {
      try {
        const config: StreamConfig = {
          audio: true,
          video: false,
          screen: false,
          audioSettings: {
            noiseRemoval: false,
            autoGainControl: true,
            echoCancellation: true,
            karaokeMode: false,
          },
        };

        await streamingService.initialize(config, roomId, userId);
        setIsConnected(true);

        // Start metrics collection
        metricsService.startCollection(roomId);

        // Get peer manager and setup event listeners
        const peerManager = streamingService.getPeerManager();
        if (peerManager) {
          peerManager.on('peer:connected', ({ peerId }) => {
            setPeers((prev) => [...prev, peerId]);
          });

          peerManager.on('peer:disconnected', ({ peerId }) => {
            setPeers((prev) => prev.filter((id) => id !== peerId));
            peerStreamsRef.current.delete(peerId);
          });

          peerManager.on('peer:stream-added', ({ peerId, stream }) => {
            if (stream) {
              peerStreamsRef.current.set(peerId, stream as MediaStream);
            }
          });
        }
      } catch (error) {
        console.error('Failed to initialize streaming:', error);
        setIsConnected(false);
      }
    };

    initialize();

    return () => {
      streamingService.disconnect();
      metricsService.stopCollection();
      setIsConnected(false);
      setPeers([]);
      peerStreamsRef.current.clear();
    };
  }, [roomId, userId]);

  const mutePeer = (peerId: string) => {
    streamingService.mutePeer(peerId);
  };

  const unmutePeer = (peerId: string) => {
    streamingService.unmutePeer(peerId);
  };

  const updateAudioSettings = (settings: Partial<AudioStreamSettings>) => {
    streamingService.updateAudioSettings(settings);
  };

  return {
    isConnected,
    peers,
    localStreamRef,
    peerStreamsRef,
    mutePeer,
    unmutePeer,
    updateAudioSettings,
  };
};

