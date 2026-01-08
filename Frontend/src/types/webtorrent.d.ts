// Type definitions for webtorrent
// Since @types/webtorrent doesn't exist, we define our own types

declare module 'webtorrent' {
  namespace WebTorrent {
    interface TorrentOptions {
      announce?: string[];
      path?: string;
    }

    interface TorrentFile {
      name: string;
      path: string;
      length: number;
      downloaded: number;
      progress: number;
      createReadStream(opts?: { start?: number; end?: number }): NodeJS.ReadableStream;
    }

    interface Peer {
      id: string;
      addr: string;
    }

    interface Torrent extends NodeJS.EventEmitter {
      infoHash: string;
      magnetURI: string;
      torrentFile: Buffer | null;
      name: string;
      path: string;
      ready: boolean;
      length: number;
      downloaded: number;
      uploaded: number;
      downloadSpeed: number;
      uploadSpeed: number;
      progress: number;
      ratio: number;
      numPeers: number;
      files: TorrentFile[];
      peers: Peer[];
      announce: string[];
      created: Date;
      createdBy: string;
      comment: string;
      destroy(callback?: (err?: Error) => void): void;
      pause(): void;
      resume(): void;
      addPeer(peer: string): boolean;
      removePeer(peer: string): boolean;
      addWebSeed(url: string): void;
      removeWebSeed(url: string): void;
      select(start: number, end: number, priority?: number): void;
      deselect(start: number, end: number): void;
      createServer(opts?: { origin?: string }): any;
      on(event: 'infoHash' | 'metadata' | 'ready' | 'done' | 'warning' | 'error', listener: () => void): this;
      on(event: 'download', listener: (bytes: number) => void): this;
      on(event: 'upload', listener: (bytes: number) => void): this;
      on(event: 'wire', listener: (wire: any) => void): this;
      on(event: 'noPeers', listener: (announceType: string) => void): this;
    }

    interface Instance extends NodeJS.EventEmitter {
      readonly torrents: Torrent[];
      readonly downloadSpeed: number;
      readonly uploadSpeed: number;
      readonly progress: number;
      readonly ratio: number;
      add(torrentId: string | Buffer | File, opts?: TorrentOptions, callback?: (torrent: Torrent) => void): Torrent;
      add(torrentId: string | Buffer | File, callback?: (torrent: Torrent) => void): Torrent;
      remove(torrentId: string | Torrent, callback?: (err?: Error) => void): void;
      destroy(callback?: (err?: Error) => void): void;
      on(event: 'torrent', listener: (torrent: Torrent) => void): this;
      on(event: 'error', listener: (err: Error) => void): this;
    }
  }

  interface WebTorrentConstructor {
    new (): WebTorrent.Instance;
    (): WebTorrent.Instance;
  }

  const WebTorrent: WebTorrentConstructor;
  export = WebTorrent;
}

