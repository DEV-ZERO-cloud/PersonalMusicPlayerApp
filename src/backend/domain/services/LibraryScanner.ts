import { Track } from '../entities/Track';
import { Artist } from '../entities/Artist';
import { Album } from '../entities/Album';
import { TrackId } from '../value_objects/TrackId';
import { ArtistId } from '../value_objects/ArtistId';
import { AlbumId } from '../value_objects/AlbumId';
import { Duration } from '../value_objects/Duration';
import { AudioQuality } from '../value_objects/AudioQuality';
import { Artwork } from '../value_objects/Artwork';
import { TrackSource } from '../entities/Track';
import { TrackRepository } from '../repositories/TrackRepository';
import { ArtistRepository } from '../repositories/ArtistRepository';
import { AlbumRepository } from '../repositories/AlbumRepository';
import { FileSystemPort } from '../../application/ports/FileSystemPort';
import { MetadataPort } from '../../application/ports/MetadataPort';
import { eventBus } from '../../events/EventBus';
import {
  LibraryScanStarted,
  LibraryScanCompleted,
  LibraryScanFailed,
} from '../events/LibraryEvents';

export interface ScanResult {
  tracksAdded: number;
  artistsAdded: number;
  albumsAdded: number;
  tracksUpdated: number;
  errors: string[];
}

export interface LibraryScannerConfig {
  supportedExtensions: string[];
  extractArtwork: boolean;
  maxFileSize: number;
}

export class LibraryScanner {
  private trackRepo: TrackRepository;
  private artistRepo: ArtistRepository;
  private albumRepo: AlbumRepository;
  private fileSystem: FileSystemPort;
  private metadata: MetadataPort;
  private config: LibraryScannerConfig;

  constructor(
    trackRepo: TrackRepository,
    artistRepo: ArtistRepository,
    albumRepo: AlbumRepository,
    fileSystem: FileSystemPort,
    metadata: MetadataPort,
    config?: Partial<LibraryScannerConfig>,
  ) {
    this.trackRepo = trackRepo;
    this.artistRepo = artistRepo;
    this.albumRepo = albumRepo;
    this.fileSystem = fileSystem;
    this.metadata = metadata;
    this.config = {
      supportedExtensions: ['.mp3', '.flac', '.m4a', '.aac', '.ogg', '.opus', '.wav', '.aiff'],
      extractArtwork: true,
      maxFileSize: 500 * 1024 * 1024,
      ...config,
    };
  }

  async scan(paths: string[]): Promise<ScanResult> {
    eventBus.publish(new LibraryScanStarted(paths));

    const startTime = Date.now();
    const result: ScanResult = {
      tracksAdded: 0,
      artistsAdded: 0,
      albumsAdded: 0,
      tracksUpdated: 0,
      errors: [],
    };

    try {
      for (const path of paths) {
        await this.scanDirectory(path, result);
      }

      eventBus.publish(
        new LibraryScanCompleted(
          result.tracksAdded,
          result.artistsAdded,
          result.albumsAdded,
          Date.now() - startTime,
        ),
      );

      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      result.errors.push(errorMessage);
      eventBus.publish(new LibraryScanFailed(errorMessage));
      throw error;
    }
  }

  private async scanDirectory(dirPath: string, result: ScanResult): Promise<void> {
    const entries = await this.fileSystem.readDirectory(dirPath);

    for (const entry of entries) {
      const fullPath = `${dirPath}/${entry.name}`;

      if (entry.isDirectory) {
        await this.scanDirectory(fullPath, result);
      } else if (entry.isFile && this.isSupportedFile(entry.name)) {
        try {
          await this.processAudioFile(fullPath, result);
        } catch (error) {
          const errorMessage = `Failed to process ${fullPath}: ${error instanceof Error ? error.message : 'Unknown error'}`;
          result.errors.push(errorMessage);
          console.error(errorMessage);
        }
      }
    }
  }

  private isSupportedFile(filename: string): boolean {
    const ext = filename.toLowerCase().substring(filename.lastIndexOf('.'));
    return this.config.supportedExtensions.includes(ext);
  }

  private async processAudioFile(filePath: string, result: ScanResult): Promise<void> {
    const stats = await this.fileSystem.getFileInfo(filePath);

    if (stats.size > this.config.maxFileSize) {
      result.errors.push(`File too large: ${filePath}`);
      return;
    }

    const existingTrack = await this.findTrackByPath(filePath);
    const metadata = await this.metadata.readMetadata(filePath);

    const trackId = existingTrack?.getId() ?? TrackId.generate();
    const duration = Duration.fromMilliseconds(Math.round(metadata.duration * 1000));
    const audioQuality = this.determineAudioQuality(metadata, filePath);
    const artwork = this.config.extractArtwork
      ? await this.metadata.extractArtwork(filePath)
      : null;

    const artistIds = await this.getOrCreateArtistIds(metadata.artist, result);
    const albumId = await this.getOrCreateAlbumId(metadata.album, metadata.artist, metadata.year, artwork, result);

    const trackProps = {
      id: trackId,
      title: metadata.title ?? this.extractTitleFromFilename(filePath),
      artists: artistIds,
      albumId,
      duration,
      trackNumber: metadata.trackNumber ?? null,
      discNumber: metadata.discNumber ?? null,
      genre: metadata.genre ?? null,
      year: metadata.year ?? null,
      artwork,
      audioQuality,
      filePath,
      streamUrl: null,
      source: TrackSource.LOCAL,
      isFavorite: existingTrack?.isFavorite() ?? false,
      playCount: existingTrack?.getPlayCount() ?? 0,
      lastPlayedAt: existingTrack?.getLastPlayedAt() ?? null,
      dateAdded: existingTrack?.getDateAdded() ?? new Date(),
      dateModified: new Date(),
      metadata: {
        bitrate: metadata.bitrate,
        sampleRate: metadata.sampleRate,
        channels: metadata.channels,
        codec: metadata.codec,
      },
    };

    const track = existingTrack
      ? Track.reconstruct({ ...existingTrack.toDTO(), ...trackProps, dateModified: new Date() })
      : Track.create(trackProps);

    if (existingTrack) {
      await this.trackRepo.save(track);
      result.tracksUpdated++;
    } else {
      await this.trackRepo.save(track);
      result.tracksAdded++;
    }
  }

  private async findTrackByPath(filePath: string): Promise<Track | null> {
    const allTracks = await this.trackRepo.findAll({ source: TrackSource.LOCAL }, { field: 'dateAdded', direction: 'desc' });
    return allTracks.items.find((t) => t.getFilePath() === filePath) ?? null;
  }

  private determineAudioQuality(metadata: any, filePath: string): AudioQuality {
    const codec = this.getCodecFromMetadata(metadata, filePath);
    const bitrate = metadata.bitrate ?? 0;
    const sampleRate = metadata.sampleRate ?? 44100;
    const bitDepth = metadata.bitDepth ?? 16;

    return AudioQuality.create(codec, bitrate, sampleRate, bitDepth);
  }

  private getCodecFromMetadata(metadata: any, filePath: string): AudioQuality['codec'] {
    if (metadata.codec) return metadata.codec;

    const ext = filePath.toLowerCase().substring(filePath.lastIndexOf('.'));
    switch (ext) {
      case '.mp3':
        return AudioQuality['prototype'].constructor.name === 'AudioQuality' ? 'mp3' : require('../value_objects/AudioQuality').AudioCodec.MP3;
      case '.flac':
        return require('../value_objects/AudioQuality').AudioCodec.FLAC;
      case '.m4a':
      case '.aac':
        return require('../value_objects/AudioQuality').AudioCodec.AAC;
      case '.ogg':
        return require('../value_objects/AudioQuality').AudioCodec.OGG;
      case '.opus':
        return require('../value_objects/AudioQuality').AudioCodec.OPUS;
      case '.wav':
        return require('../value_objects/AudioQuality').AudioCodec.WAV;
      case '.aiff':
        return require('../value_objects/AudioQuality').AudioCodec.AIFF;
      default:
        return require('../value_objects/AudioQuality').AudioCodec.MP3;
    }
  }

  private async getOrCreateArtistIds(artistNames: string | string[] | undefined, result: ScanResult): Promise<ArtistId[]> {
    const names = Array.isArray(artistNames) ? artistNames : artistNames ? [artistNames] : ['Unknown Artist'];
    const ids: ArtistId[] = [];

    for (const name of names) {
      if (!name || name.trim() === '') continue;

      let artist = await this.findArtistByName(name.trim());
      if (!artist) {
        artist = Artist.create({
          name: name.trim(),
          sortName: name.trim().toLowerCase(),
          artwork: null,
          genres: [],
          biography: null,
        });
        await this.artistRepo.save(artist);
        result.artistsAdded++;
      }
      ids.push(artist.getId());
    }

    return ids.length > 0 ? ids : [ArtistId.create('unknown_artist')];
  }

  private async findArtistByName(name: string): Promise<Artist | null> {
    const searchResult = await this.artistRepo.search(name);
    return searchResult.items.find((a) => a.getName().toLowerCase() === name.toLowerCase()) ?? null;
  }

  private async getOrCreateAlbumId(
    albumName: string | undefined,
    artistName: string | undefined,
    year: number | undefined,
    artwork: Artwork | null,
    result: ScanResult,
  ): Promise<AlbumId | null> {
    if (!albumName || albumName.trim() === '') return null;

    const artistNames = artistName ? (Array.isArray(artistName) ? artistName : [artistName]) : ['Unknown Artist'];
    const primaryArtist = artistNames[0];

    let album = await this.findAlbumByNameAndArtist(albumName.trim(), primaryArtist);
    if (!album) {
      const artistIds = await this.getOrCreateArtistIds(artistName, result);
      album = Album.create({
        title: albumName.trim(),
        artistId: artistIds[0],
        artistName: primaryArtist,
        releaseDate: year ? new Date(year, 0, 1) : null,
        artwork,
        genres: [],
        label: null,
        copyright: null,
        isCompilation: artistNames.length > 1,
      });
      await this.albumRepo.save(album);
      result.albumsAdded++;
    }

    return album.getId();
  }

  private async findAlbumByNameAndArtist(name: string, artist: string): Promise<Album | null> {
    const searchResult = await this.albumRepo.search(name);
    return searchResult.items.find(
      (a) => a.getTitle().toLowerCase() === name.toLowerCase() && a.getArtistName().toLowerCase() === artist.toLowerCase(),
    ) ?? null;
  }

  private extractTitleFromFilename(filePath: string): string {
    const filename = filePath.substring(filePath.lastIndexOf('/') + 1);
    const nameWithoutExt = filename.substring(0, filename.lastIndexOf('.'));
    return nameWithoutExt;
  }

  async scanSingleFile(filePath: string): Promise<Track | null> {
    if (!this.isSupportedFile(filePath)) {
      throw new Error(`Unsupported file format: ${filePath}`);
    }

    const result: ScanResult = {
      tracksAdded: 0,
      artistsAdded: 0,
      albumsAdded: 0,
      tracksUpdated: 0,
      errors: [],
    };

    await this.processAudioFile(filePath, result);

    if (result.errors.length > 0) {
      throw new Error(result.errors[0]);
    }

    return null;
  }
}