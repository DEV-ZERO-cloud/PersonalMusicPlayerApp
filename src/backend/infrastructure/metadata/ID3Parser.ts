import { MetadataPort, AudioMetadata } from '../../application/ports/MetadataPort';

let musicMetadata: any;

try {
  musicMetadata = require('music-metadata');
} catch (error) {
  console.warn('music-metadata not available');
}

export class ID3Parser implements MetadataPort {
  async readMetadata(filePath: string): Promise<AudioMetadata> {
    if (!musicMetadata) {
      return this.getFallbackMetadata(filePath);
    }

    try {
      const metadata = await musicMetadata.parseFile(filePath, { native: true });
      return this.mapMetadata(metadata.common, metadata.format);
    } catch (error) {
      console.error('Failed to parse metadata:', error);
      return this.getFallbackMetadata(filePath);
    }
  }

  async writeMetadata(filePath: string, metadata: Partial<AudioMetadata>): Promise<void> {
    if (!musicMetadata) {
      throw new Error('music-metadata not available for writing');
    }

    try {
      await musicMetadata.writeFile(filePath, this.mapToMusicMetadata(metadata));
    } catch (error) {
      console.error('Failed to write metadata:', error);
      throw error;
    }
  }

  async extractArtwork(filePath: string): Promise<Buffer | null> {
    if (!musicMetadata) return null;

    try {
      const metadata = await musicMetadata.parseFile(filePath, { native: true });
      if (metadata.common.picture && metadata.common.picture.length > 0) {
        return Buffer.from(metadata.common.picture[0].data);
      }
      return null;
    } catch (error) {
      console.error('Failed to extract artwork:', error);
      return null;
    }
  }

  async writeArtwork(filePath: string, artworkData: Buffer, mimeType = 'image/jpeg'): Promise<void> {
    if (!musicMetadata) {
      throw new Error('music-metadata not available for writing artwork');
    }

    try {
      await musicMetadata.writeFile(filePath, {
        common: {
          picture: [{
            data: artworkData,
            format: mimeType,
            type: 'Cover (front)',
          }],
        },
      });
    } catch (error) {
      console.error('Failed to write artwork:', error);
      throw error;
    }
  }

  async removeArtwork(filePath: string): Promise<void> {
    if (!musicMetadata) {
      throw new Error('music-metadata not available for removing artwork');
    }

    try {
      await musicMetadata.writeFile(filePath, {
        common: {
          picture: [],
        },
      });
    } catch (error) {
      console.error('Failed to remove artwork:', error);
      throw error;
    }
  }

  getSupportedTags(): string[] {
    return [
      'title', 'artist', 'album', 'albumArtist', 'year', 'genre',
      'trackNumber', 'totalTracks', 'discNumber', 'totalDiscs',
      'composer', 'conductor', 'lyricist', 'grouping', 'bpm',
      'isrc', 'copyright', 'lyrics', 'comment', 'artwork',
    ];
  }

  getSupportedFormats(): string[] {
    return ['mp3', 'flac', 'm4a', 'aac', 'ogg', 'opus', 'wav', 'aiff', 'wma', 'ape'];
  }

  private mapMetadata(common: any, format: any): AudioMetadata {
    return {
      title: common.title,
      artist: common.artist ? (Array.isArray(common.artist) ? common.artist : [common.artist]) : undefined,
      album: common.album,
      albumArtist: common.albumartist,
      year: common.year,
      genre: common.genre ? (Array.isArray(common.genre) ? common.genre[0] : common.genre) : undefined,
      trackNumber: common.track?.no,
      totalTracks: common.track?.of,
      discNumber: common.disk?.no,
      totalDiscs: common.disk?.of,
      duration: format.duration ?? 0,
      bitrate: format.bitrate,
      sampleRate: format.sampleRate,
      channels: format.numberOfChannels,
      codec: format.codec,
      bitDepth: format.bitsPerSample,
      composer: common.composer,
      conductor: common.conductor,
      lyricist: common.lyricist,
      grouping: common.grouping,
      bpm: common.bpm,
      isrc: common.isrc,
      copyright: common.copyright,
      lyrics: common.lyrics,
      comment: common.comment,
      artwork: common.picture && common.picture.length > 0 ? Buffer.from(common.picture[0].data) : undefined,
    };
  }

  private mapToMusicMetadata(metadata: Partial<AudioMetadata>): any {
    const result: any = { common: {} };

    if (metadata.title !== undefined) result.common.title = metadata.title;
    if (metadata.artist !== undefined) result.common.artist = metadata.artist;
    if (metadata.album !== undefined) result.common.album = metadata.album;
    if (metadata.albumArtist !== undefined) result.common.albumartist = metadata.albumArtist;
    if (metadata.year !== undefined) result.common.year = metadata.year;
    if (metadata.genre !== undefined) result.common.genre = metadata.genre;
    if (metadata.trackNumber !== undefined) result.common.track = { no: metadata.trackNumber };
    if (metadata.totalTracks !== undefined) result.common.track = { ...result.common.track, of: metadata.totalTracks };
    if (metadata.discNumber !== undefined) result.common.disk = { no: metadata.discNumber };
    if (metadata.totalDiscs !== undefined) result.common.disk = { ...result.common.disk, of: metadata.totalDiscs };
    if (metadata.composer !== undefined) result.common.composer = metadata.composer;
    if (metadata.conductor !== undefined) result.common.conductor = metadata.conductor;
    if (metadata.lyricist !== undefined) result.common.lyricist = metadata.lyricist;
    if (metadata.grouping !== undefined) result.common.grouping = metadata.grouping;
    if (metadata.bpm !== undefined) result.common.bpm = metadata.bpm;
    if (metadata.isrc !== undefined) result.common.isrc = metadata.isrc;
    if (metadata.copyright !== undefined) result.common.copyright = metadata.copyright;
    if (metadata.lyrics !== undefined) result.common.lyrics = metadata.lyrics;
    if (metadata.comment !== undefined) result.common.comment = metadata.comment;
    if (metadata.artwork !== undefined) {
      result.common.picture = [{
        data: metadata.artwork,
        format: 'image/jpeg',
        type: 'Cover (front)',
      }];
    }

    return result;
  }

  private getFallbackMetadata(filePath: string): AudioMetadata {
    const filename = filePath.split('/').pop() ?? '';
    const nameWithoutExt = filename.replace(/\.[^/.]+$/, '');

    return {
      title: nameWithoutExt,
      artist: ['Unknown Artist'],
      album: 'Unknown Album',
      duration: 0,
    };
  }
}