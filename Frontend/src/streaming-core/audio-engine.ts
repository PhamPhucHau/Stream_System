// Audio Engine - Plain TypeScript, không phụ thuộc React
import type { AudioStreamSettings } from '@/types/streaming';

export class AudioEngine {
  private audioContext: AudioContext | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  private gainNode: GainNode | null = null;
  private settings: AudioStreamSettings;

  constructor(settings: AudioStreamSettings) {
    this.settings = settings;
  }

  async initialize(): Promise<void> {
    try {
      this.audioContext = new AudioContext();
    } catch (error) {
      console.error('Failed to initialize AudioContext:', error);
      throw error;
    }
  }

  async processStream(stream: MediaStream): Promise<MediaStream> {
    if (!this.audioContext) {
      await this.initialize();
    }

    if (!this.audioContext) {
      throw new Error('AudioContext not initialized');
    }

    // Create source from input stream
    this.sourceNode = this.audioContext.createMediaStreamSource(stream);
    
    // Create gain node for AGC
    this.gainNode = this.audioContext.createGain();
    this.sourceNode.connect(this.gainNode);

    // Apply audio settings
    await this.applySettings(stream);

    // Create destination stream
    const destination = this.audioContext.createMediaStreamDestination();
    this.gainNode.connect(destination);

    return destination.stream;
  }

  private async applySettings(stream: MediaStream): Promise<void> {
    const audioTracks = stream.getAudioTracks();
    
    for (const track of audioTracks) {
      const constraints: MediaTrackConstraints = {
        echoCancellation: this.settings.echoCancellation,
        noiseSuppression: this.settings.noiseRemoval,
        autoGainControl: this.settings.autoGainControl,
      };

      await track.applyConstraints(constraints);
    }

    // Apply gain for AGC
    if (this.gainNode && this.settings.autoGainControl) {
      // Auto-adjust gain based on audio level
      this.adjustGain();
    }
  }

  private adjustGain(): void {
    // Simplified AGC implementation
    // In production, you'd analyze audio levels and adjust gain accordingly
    if (this.gainNode) {
      this.gainNode.gain.value = 1.0; // Default gain
    }
  }

  updateSettings(settings: Partial<AudioStreamSettings>): void {
    this.settings = { ...this.settings, ...settings };
  }

  setKaraokeMode(enabled: boolean): void {
    this.settings.karaokeMode = enabled;
    // Apply karaoke-specific audio processing
  }

  cleanup(): void {
    if (this.sourceNode) {
      this.sourceNode.disconnect();
      this.sourceNode = null;
    }
    if (this.gainNode) {
      this.gainNode.disconnect();
      this.gainNode = null;
    }
    if (this.audioContext && this.audioContext.state !== 'closed') {
      this.audioContext.close();
      this.audioContext = null;
    }
  }
}

