// Torrent Engine - Plain TypeScript, không phụ thuộc React
import WebTorrent from 'webtorrent';
import type { TorrentInfo, TorrentFile } from '@/types/streaming';
import { EventEmitter } from './events';

export class TorrentEngine extends EventEmitter {
  private client: WebTorrent.Instance | null = null;
  private torrents: Map<string, WebTorrent.Torrent> = new Map();

  constructor() {
    super();
  }

  initialize(): void {
    this.client = new WebTorrent();
    
    this.client.on('error', (error) => {
      console.error('WebTorrent error:', error);
      this.emit('torrent:error', { error });
    });
  }

  async addTorrent(infoHash: string, options?: WebTorrent.TorrentOptions): Promise<WebTorrent.Torrent> {
    if (!this.client) {
      this.initialize();
    }

    if (!this.client) {
      throw new Error('WebTorrent client not initialized');
    }

    return new Promise((resolve, reject) => {
      const torrent = this.client!.add(infoHash, options || {}, (torrent) => {
        if (torrent.ready) {
          this.torrents.set(infoHash, torrent);
          this.emit('torrent:ready', {
            infoHash,
            name: torrent.name,
            files: torrent.files.map((f) => ({
              name: f.name,
              path: f.path,
              length: f.length,
            })),
          });
          resolve(torrent);
        }
      });

      torrent.on('error', (error) => {
        console.error(`Torrent error for ${infoHash}:`, error);
        this.emit('torrent:error', { infoHash, error });
        reject(error);
      });

      torrent.on('download', () => {
        const progress = torrent.progress;
        this.emit('torrent:progress', {
          infoHash,
          progress,
          downloaded: torrent.downloaded,
          uploaded: torrent.uploaded,
        });
      });

      torrent.on('done', () => {
        this.emit('torrent:done', { infoHash });
      });
    });
  }

  getTorrent(infoHash: string): WebTorrent.Torrent | undefined {
    return this.torrents.get(infoHash);
  }

  async getTorrentInfo(infoHash: string): Promise<TorrentInfo> {
    const torrent = this.torrents.get(infoHash);
    if (!torrent) {
      throw new Error(`Torrent ${infoHash} not found`);
    }

    return {
      infoHash,
      name: torrent.name,
      length: torrent.length,
      files: torrent.files.map((f) => ({
        name: f.name,
        path: f.path,
        length: f.length,
      })),
    };
  }

  async getFileStream(infoHash: string, filePath: string): Promise<ReadableStream> {
    const torrent = this.torrents.get(infoHash);
    if (!torrent) {
      throw new Error(`Torrent ${infoHash} not found`);
    }

    const file = torrent.files.find((f) => f.path === filePath);
    if (!file) {
      throw new Error(`File ${filePath} not found in torrent ${infoHash}`);
    }

    return file.createReadStream() as unknown as ReadableStream;
  }

  getPeers(infoHash: string): WebTorrent.Peer[] {
    const torrent = this.torrents.get(infoHash);
    if (!torrent) {
      return [];
    }
    return torrent.peers;
  }

  getStats(infoHash: string): {
    progress: number;
    downloaded: number;
    uploaded: number;
    downloadSpeed: number;
    uploadSpeed: number;
    numPeers: number;
  } {
    const torrent = this.torrents.get(infoHash);
    if (!torrent) {
      return {
        progress: 0,
        downloaded: 0,
        uploaded: 0,
        downloadSpeed: 0,
        uploadSpeed: 0,
        numPeers: 0,
      };
    }

    return {
      progress: torrent.progress,
      downloaded: torrent.downloaded,
      uploaded: torrent.uploaded,
      downloadSpeed: torrent.downloadSpeed,
      uploadSpeed: torrent.uploadSpeed,
      numPeers: torrent.numPeers,
    };
  }

  removeTorrent(infoHash: string): void {
    const torrent = this.torrents.get(infoHash);
    if (torrent && this.client) {
      this.client.remove(torrent);
      this.torrents.delete(infoHash);
      this.emit('torrent:removed', { infoHash });
    }
  }

  cleanup(): void {
    // Remove all torrents
    this.torrents.forEach((_, infoHash) => {
      this.removeTorrent(infoHash);
    });

    // Destroy client
    if (this.client) {
      this.client.destroy();
      this.client = null;
    }

    this.removeAllListeners();
  }
}

