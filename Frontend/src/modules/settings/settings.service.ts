// Settings Service - Xử lý user settings
import type { AudioSettings } from '@/types';

const SETTINGS_KEY = 'user_settings';

export class SettingsService {
  getAudioSettings(): AudioSettings {
    const stored = localStorage.getItem(`${SETTINGS_KEY}_audio`);
    if (stored) {
      return JSON.parse(stored);
    }

    // Default settings
    return {
      noiseRemoval: false,
      autoGainControl: true,
      echoCancellation: true,
      karaokeMode: false,
      keepSettings: false,
      autoEnable: false,
    };
  }

  saveAudioSettings(settings: AudioSettings): void {
    localStorage.setItem(`${SETTINGS_KEY}_audio`, JSON.stringify(settings));
  }

  getLanguage(): string {
    return localStorage.getItem(`${SETTINGS_KEY}_language`) || 'en';
  }

  saveLanguage(language: string): void {
    localStorage.setItem(`${SETTINGS_KEY}_language`, language);
  }

  getTheme(): 'light' | 'dark' {
    return (localStorage.getItem(`${SETTINGS_KEY}_theme`) as 'light' | 'dark') || 'light';
  }

  saveTheme(theme: 'light' | 'dark'): void {
    localStorage.setItem(`${SETTINGS_KEY}_theme`, theme);
  }
}

export const settingsService = new SettingsService();

