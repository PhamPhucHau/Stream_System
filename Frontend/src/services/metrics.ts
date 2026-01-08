// Metrics Service - Collect và gửi metrics về backend
import type { StreamStats } from '@/types';
import { logger } from './logger';

interface NetworkMetrics {
  bandwidth: number;
  latency: number;
  packetLoss: number;
  jitter: number;
}

interface RoomMetrics {
  roomId: string;
  peerCount: number;
  streamStats: StreamStats[];
  networkMetrics: NetworkMetrics;
  timestamp: number;
}

class MetricsService {
  private metrics: RoomMetrics[] = [];
  private collectionInterval: NodeJS.Timeout | null = null;
  private sendInterval: NodeJS.Timeout | null = null;
  private currentRoomId: string | null = null;

  startCollection(roomId: string): void {
    this.currentRoomId = roomId;
    
    // Collect metrics every 5 seconds
    this.collectionInterval = setInterval(() => {
      this.collectMetrics(roomId);
    }, 5000);

    // Send metrics to backend every 30 seconds
    this.sendInterval = setInterval(() => {
      this.sendMetrics();
    }, 30000);
  }

  stopCollection(): void {
    if (this.collectionInterval) {
      clearInterval(this.collectionInterval);
      this.collectionInterval = null;
    }

    if (this.sendInterval) {
      clearInterval(this.sendInterval);
      this.sendInterval = null;
    }

    // Send remaining metrics before stopping
    this.sendMetrics();
    this.currentRoomId = null;
  }

  private collectMetrics(roomId: string): void {
    // Collect network metrics
    const networkMetrics = this.getNetworkMetrics();

    // Collect stream stats (would come from streaming core)
    const streamStats: StreamStats[] = [];

    const metric: RoomMetrics = {
      roomId,
      peerCount: 0, // Would be updated from peer manager
      streamStats,
      networkMetrics,
      timestamp: Date.now(),
    };

    this.metrics.push(metric);

    // Keep only last 100 metrics
    if (this.metrics.length > 100) {
      this.metrics.shift();
    }
  }

  private getNetworkMetrics(): NetworkMetrics {
    // Simplified - in production, would use Network Information API or WebRTC stats
    const connection = (navigator as any).connection || 
                      (navigator as any).mozConnection || 
                      (navigator as any).webkitConnection;

    return {
      bandwidth: connection?.downlink ? connection.downlink * 1000 : 0, // Convert to kbps
      latency: 0, // Would be measured from WebRTC stats
      packetLoss: 0, // Would be measured from WebRTC stats
      jitter: 0, // Would be measured from WebRTC stats
    };
  }

  updateStreamStats(stats: StreamStats[]): void {
    // Update latest metric with stream stats
    if (this.metrics.length > 0) {
      const latest = this.metrics[this.metrics.length - 1];
      latest.streamStats = stats;
    }
  }

  updatePeerCount(count: number): void {
    if (this.metrics.length > 0) {
      const latest = this.metrics[this.metrics.length - 1];
      latest.peerCount = count;
    }
  }

  private async sendMetrics(): Promise<void> {
    if (this.metrics.length === 0) return;

    const metricsToSend = [...this.metrics];
    this.metrics = [];

    try {
      // In production, send to backend
      // await apiService.post('/metrics', { metrics: metricsToSend });
      
      logger.debug('Metrics collected', {
        count: metricsToSend.length,
        roomId: this.currentRoomId,
      });
    } catch (error) {
      logger.error('Failed to send metrics', {}, error as Error);
      // Re-add metrics if send failed
      this.metrics.unshift(...metricsToSend);
    }
  }

  getMetrics(): RoomMetrics[] {
    return [...this.metrics];
  }

  clearMetrics(): void {
    this.metrics = [];
  }
}

export const metricsService = new MetricsService();

