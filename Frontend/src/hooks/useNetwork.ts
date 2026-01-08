// useNetwork Hook - Monitor network quality
import { useEffect, useState } from 'react';
import { metricsService } from '@/services';
import type { StreamStats } from '@/types';

interface NetworkQuality {
  bandwidth: number;
  latency: number;
  packetLoss: number;
  quality: 'low' | 'medium' | 'high';
}

export const useNetwork = () => {
  const [quality, setQuality] = useState<NetworkQuality>({
    bandwidth: 0,
    latency: 0,
    packetLoss: 0,
    quality: 'medium',
  });

  useEffect(() => {
    const updateQuality = () => {
      const connection = (navigator as any).connection || 
                        (navigator as any).mozConnection || 
                        (navigator as any).webkitConnection;

      if (connection) {
        const bandwidth = connection.downlink ? connection.downlink * 1000 : 0;
        const effectiveType = connection.effectiveType || '4g';

        let networkQuality: 'low' | 'medium' | 'high' = 'medium';
        if (effectiveType === '4g' && bandwidth > 5000) {
          networkQuality = 'high';
        } else if (effectiveType === '2g' || bandwidth < 1000) {
          networkQuality = 'low';
        }

        setQuality({
          bandwidth,
          latency: 0, // Would be updated from WebRTC stats
          packetLoss: 0, // Would be updated from WebRTC stats
          quality: networkQuality,
        });
      }
    };

    updateQuality();

    const connection = (navigator as any).connection || 
                      (navigator as any).mozConnection || 
                      (navigator as any).webkitConnection;

    if (connection) {
      connection.addEventListener('change', updateQuality);
      return () => {
        connection.removeEventListener('change', updateQuality);
      };
    }
  }, []);

  const updateStreamStats = (stats: StreamStats[]) => {
    metricsService.updateStreamStats(stats);
    
    // Calculate average quality from stats
    if (stats.length > 0) {
      const avgLatency = stats.reduce((sum, s) => sum + s.latency, 0) / stats.length;
      const avgPacketLoss = stats.reduce((sum, s) => sum + s.packetLoss, 0) / stats.length;

      let networkQuality: 'low' | 'medium' | 'high' = 'medium';
      if (avgLatency < 100 && avgPacketLoss < 1) {
        networkQuality = 'high';
      } else if (avgLatency > 300 || avgPacketLoss > 5) {
        networkQuality = 'low';
      }

      setQuality((prev) => ({
        ...prev,
        latency: avgLatency,
        packetLoss: avgPacketLoss,
        quality: networkQuality,
      }));
    }
  };

  return {
    quality,
    updateStreamStats,
  };
};

