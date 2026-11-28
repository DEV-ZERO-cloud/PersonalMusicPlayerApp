import { Artwork } from '../../../domain/value_objects/Artwork';

export interface AudioMetadata {
  title?: string;
  artist?: string | string[];
  album?: string;
  albumArtist?: string;
  year?: number;
  genre?: string;
  trackNumber?: number;
  totalTracks?: number;
  discNumber?: number;
  totalDiscs?: number;
  duration: number;
  bitrate?: number;
  sampleRate?: number;
  channels?: number;
  codec?: string;
  bitDepth?: number;
  composer?: string;
  conductor?: string;
  lyricist?: string;
  grouping?: string;
  bpm?: number;
  isrc?: string;
  copyright?: string;
  lyrics?: string;
  comment?: string;
  artwork?: Buffer;
}

export interface MetadataPort {
  readMetadata(filePath: string): Promise<AudioMetadata>;
  writeMetadata(filePath: string, metadata: Partial<AudioMetadata>): Promise<void>;
  extractArtwork(filePath: string): Promise<Buffer | null>;
  writeArtwork(filePath: string, artworkData: Buffer, mimeType?: string): Promise<void>;
  removeArtwork(filePath: string): Promise<void>;
  getSupportedTags(): string[];
  getSupportedFormats(): string[];
}

export interface MetadataAdapter {
  read(filePath: string): Promise<AudioMetadata>;
  write(filePath: string, metadata: Partial<AudioMetadata>): Promise<void>;
}

export class MetadataPortAdapter implements MetadataPort {
  constructor(private adapter: MetadataAdapter) {}

  async readMetadata(filePath: string): Promise<AudioMetadata> {
    return this.adapter.read(filePath);
  }

  async writeMetadata(filePath: string, metadata: Partial<AudioMetadata>): Promise<void> {
    await this.adapter.write(filePath, metadata);
  }

  async extractArtwork(filePath: string): Promise<Buffer | null> {
    return null;
  }

  async writeArtwork(filePath: string, artworkData: Buffer, mimeType?: string): Promise<void> {
    await this.writeMetadata(filePath, { artwork: artworkData });
  }

  async removeArtwork(filePath: string): Promise<void> {
    await this.writeMetadata(filePath, { artwork: Buffer.alloc(0) });
  }

  getSupportedTags(): string[] {
    return [];
  }

  getSupportedFormats(): string[] {
    return [];
  }
}