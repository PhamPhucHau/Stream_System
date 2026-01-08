// useAudio Hook - Quản lý audio stream và settings
import { useEffect, useRef, useState } from 'react';
import { streamingService } from '@/modules/streaming';
import { settingsService } from '@/modules/settings';
import type { AudioSettings, AudioStreamSettings } from '@/types';

export const useAudio = () => {
  const [isMuted, setIsMuted] = useState(false);
  const [audioSettings, setAudioSettings] = useState<AudioSettings>(
    settingsService.getAudioSettings()
  );
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    // Load saved settings
    const saved = settingsService.getAudioSettings();
    setAudioSettings(saved);

    // Apply settings to streaming service
    if (streamingService.getPeerManager()) {
      streamingService.updateAudioSettings({
        noiseRemoval: saved.noiseRemoval,
        autoGainControl: saved.autoGainControl,
        echoCancellation: saved.echoCancellation,
        karaokeMode: saved.karaokeMode,
      });
    }
  }, []);

  const toggleMute = () => {
    setIsMuted((prev) => !prev);
    // Mute/unmute logic would be handled by streaming service
  };

  const updateSettings = (updates: Partial<AudioSettings>) => {
    const newSettings = { ...audioSettings, ...updates };
    setAudioSettings(newSettings);
    settingsService.saveAudioSettings(newSettings);

    // Apply to streaming service
    if (streamingService.getPeerManager()) {
      streamingService.updateAudioSettings({
        noiseRemoval: newSettings.noiseRemoval,
        autoGainControl: newSettings.autoGainControl,
        echoCancellation: newSettings.echoCancellation,
        karaokeMode: newSettings.karaokeMode,
      });
    }
  };

  const setKaraokeMode = (enabled: boolean) => {
    updateSettings({ karaokeMode: enabled });
    streamingService.setKaraokeMode(enabled);
  };

  return {
    isMuted,
    audioSettings,
    toggleMute,
    updateSettings,
    setKaraokeMode,
    streamRef,
  };
};

