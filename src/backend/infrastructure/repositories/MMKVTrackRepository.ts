import { TrackRepository, TrackFilter, TrackSortOptions, PaginationOptions, PaginatedResult } from '../../../domain/repositories/TrackRepository';
import { Track } from '../../../domain/entities/Track';
import { TrackId } from '../../../domain/value_objects/TrackId';
import { ArtistId } from '../../../domain/value_objects/ArtistId';
import { AlbumId } from '../../../domain/value_objects/AlbumId';
import { Duration } from '../../../domain/value_objects/Duration';
import { TrackSource } from '../../../domain/entities/Track';
import { BaseMMKVRepository } from './BaseMMKVRepository';
import { StoragePort } from '../../../application/ports/StoragePort';

interface TrackDTO {
  id: string;
  title: string;
  artistIds: string[];
  albumId: string | null;
  durationMs: number;
  trackNumber: number | null;
  discNumber: number | null;
  genre: string | null;
  year: number | null;
  artworkUri: string | null;
  artworkWidth: number;
  artworkHeight: number;
  artworkMimeType: string;
  artworkSize: number;
  audioQualityCodec: string;
  audioQualityBitrate: number;
  audioQualitySampleRate: number;
  audioQualityBitDepth: number;
  audioQualityTier: string;
  audioQualityIsLossless: boolean;
  filePath: string | null;
  streamUrl: string | null;
  source: string;
  isFavorite: boolean;
  playCount: number;
  lastPlayedAt: string | null;
  dateAdded: string;
  dateModified: string;
  metadata: Record<string, unknown>;
}

export class MMKVTrackRepository extends BaseMMKVRepository<TrackDTO> implements TrackRepository {
  constructor(storage: StoragePort) {
    super(storage, 'tracks');
  }

  async findById(id: TrackId): Promise<Track | null> {
    const dto = await super.findById(id.getValue());
    return dto ? this.toEntity(dto) : null;
  }

  async findByIds(ids: TrackId[]): Promise<Track[]> {
    const dtos = await super.findByIds(ids.map((id) => id.getValue()));
    return dtos.map((dto) => this.toEntity(dto));
  }

  async findAll(
    filter?: TrackFilter,
    sort?: TrackSortOptions,
    pagination?: PaginationOptions,
  ): Promise<PaginatedResult<Track>> {
    let tracks = await this.findAll();

    if (filter) {
      tracks = this.applyFilter(tracks, filter);
    }

    if (sort) {
      tracks = this.applySort(tracks, sort);
    }

    const total = tracks.length;

    if (pagination) {
      const start = pagination.offset;
      const end = start + pagination.limit;
      tracks = tracks.slice(start, end);
    }

    return {
      items: tracks,
      total,
      offset: pagination?.offset ?? 0,
      limit: pagination?.limit ?? total,
      hasMore: pagination ? pagination.offset + pagination.limit < total : false,
    };
  }

  async findByArtist(
    artistId: ArtistId,
    sort?: TrackSortOptions,
    pagination?: PaginationOptions,
  ): Promise<PaginatedResult<Track>> {
    return this.findAll(
      { artistId },
      sort,
      pagination,
    );
  }

  async findByAlbum(albumId: AlbumId, sort?: TrackSortOptions): Promise<Track[]> {
    const result = await this.findAll({ albumId }, sort);
    return result.items;
  }

  async findFavorites(pagination?: PaginationOptions): Promise<PaginatedResult<Track>> {
    return this.findAll({ isFavorite: true }, { field: 'dateAdded', direction: 'desc' }, pagination);
  }

  async findRecent(limit: number): Promise<Track[]> {
    const result = await this.findAll(undefined, { field: 'dateAdded', direction: 'desc' }, { offset: 0, limit });
    return result.items;
  }

  async findMostPlayed(limit: number): Promise<Track[]> {
    const result = await this.findAll(undefined, { field: 'playCount', direction: 'desc' }, { offset: 0, limit });
    return result.items;
  }

  async search(
    query: string,
    filter?: TrackFilter,
    pagination?: PaginationOptions,
  ): Promise<PaginatedResult<Track>> {
    const allTracks = await this.findAll(filter);
    const lowerQuery = query.toLowerCase();

    const filtered = allTracks.items.filter((track) => {
      return (
        track.getTitle().toLowerCase().includes(lowerQuery) ||
        track.getArtists().some((artistId) => artistId.getValue().toLowerCase().includes(lowerQuery))
      );
    });

    const total = filtered.length;
    const start = pagination?.offset ?? 0;
    const end = start + (pagination?.limit ?? total);

    return {
      items: filtered.slice(start, end),
      total,
      offset: start,
      limit: pagination?.limit ?? total,
      hasMore: end < total,
    };
  }

  async save(track: Track): Promise<void> {
    await super.save(this.toDTO(track));
  }

  async saveMany(tracks: Track[]): Promise<void> {
    await super.saveMany(tracks.map((t) => this.toDTO(t)));
  }

  async delete(id: TrackId): Promise<void> {
    await super.delete(id.getValue());
  }

  async deleteMany(ids: TrackId[]): Promise<void> {
    await super.deleteMany(ids.map((id) => id.getValue()));
  }

  async count(filter?: TrackFilter): Promise<number> {
    if (!filter) return super.count();
    const tracks = await this.findAll(filter);
    return tracks.length;
  }

  async getTotalDuration(filter?: TrackFilter): Promise<Duration> {
    const tracks = await this.findAll(filter);
    let totalMs = 0;
    for (const track of tracks) {
      totalMs += track.getDuration().getMilliseconds();
    }
    return Duration.fromMilliseconds(totalMs);
  }

  async getGenres(): Promise<string[]> {
    const tracks = await this.findAll();
    const genres = new Set<string>();
    for (const track of tracks) {
      const genre = track.getGenre();
      if (genre) genres.add(genre);
    }
    return Array.from(genres).sort();
  }

  async getYears(): Promise<number[]> {
    const tracks = await this.findAll();
    const years = new Set<number>();
    for (const track of tracks) {
      const year = track.getYear();
      if (year) years.add(year);
    }
    return Array.from(years).sort((a, b) => b - a);
  }

  private applyFilter(tracks: Track[], filter: TrackFilter): Track[] {
    return tracks.filter((track) => {
      if (filter.artistId && !track.getArtists().some((a) => a.equals(filter.artistId!))) return false;
      if (filter.albumId && !track.getAlbumId()?.equals(filter.albumId)) return false;
      if (filter.genre && track.getGenre() !== filter.genre) return false;
      if (filter.year && track.getYear() !== filter.year) return false;
      if (filter.isFavorite !== undefined && track.isFavorite() !== filter.isFavorite) return false;
      if (filter.source && track.getSource() !== filter.source) return false;
      if (filter.searchQuery) {
        const query = filter.searchQuery.toLowerCase();
        const matchesTitle = track.getTitle().toLowerCase().includes(query);
        const matchesArtist = track.getArtists().some((a) => a.getValue().toLowerCase().includes(query));
        if (!matchesTitle && !matchesArtist) return false;
      }
      return true;
    });
  }

  private applySort(tracks: Track[], sort: TrackSortOptions): Track[] {
    const direction = sort.direction === 'asc' ? 1 : -1;
    return [...tracks].sort((a, b) => {
      let aVal: any;
      let bVal: any;

      switch (sort.field) {
        case 'title':
          aVal = a.getTitle().toLowerCase();
          bVal = b.getTitle().toLowerCase();
          break;
        case 'artist':
          aVal = a.getArtists()[0]?.getValue() ?? '';
          bVal = b.getArtists()[0]?.getValue() ?? '';
          break;
        case 'album':
          aVal = a.getAlbumId()?.getValue() ?? '';
          bVal = b.getAlbumId()?.getValue() ?? '';
          break;
        case 'year':
          aVal = a.getYear() ?? 0;
          bVal = b.getYear() ?? 0;
          break;
        case 'dateAdded':
          aVal = a.getDateAdded().getTime();
          bVal = b.getDateAdded().getTime();
          break;
        case 'playCount':
          aVal = a.getPlayCount();
          bVal = b.getPlayCount();
          break;
        case 'duration':
          aVal = a.getDuration().getMilliseconds();
          bVal = b.getDuration().getMilliseconds();
          break;
        default:
          return 0;
      }

      if (aVal < bVal) return -1 * direction;
      if (aVal > bVal) return 1 * direction;
      return 0;
    });
  }

  private toDTO(track: Track): TrackDTO {
    const artwork = track.getArtwork();
    const audioQuality = track.getAudioQuality();

    return {
      id: track.getId().getValue(),
      title: track.getTitle(),
      artistIds: track.getArtists().map((a) => a.getValue()),
      albumId: track.getAlbumId()?.getValue() ?? null,
      durationMs: track.getDuration().getMilliseconds(),
      trackNumber: track.getTrackNumber(),
      discNumber: track.getDiscNumber(),
      genre: track.getGenre(),
      year: track.getYear(),
      artworkUri: artwork?.getUri() ?? null,
      artworkWidth: artwork?.getWidth() ?? 0,
      artworkHeight: artwork?.getHeight() ?? 0,
      artworkMimeType: artwork?.getMimeType() ?? '',
      artworkSize: artwork?.getSize() ?? 0,
      audioQualityCodec: audioQuality.getCodec(),
      audioQualityBitrate: audioQuality.getBitrate(),
      audioQualitySampleRate: audioQuality.getSampleRate(),
      audioQualityBitDepth: audioQuality.getBitDepth(),
      audioQualityTier: audioQuality.getTier(),
      audioQualityIsLossless: audioQuality.isLosslessQuality(),
      filePath: track.getFilePath(),
      streamUrl: track.getStreamUrl(),
      source: track.getSource(),
      isFavorite: track.isFavorite(),
      playCount: track.getPlayCount(),
      lastPlayedAt: track.getLastPlayedAt()?.toISOString() ?? null,
      dateAdded: track.getDateAdded().toISOString(),
      dateModified: track.getDateModified().toISOString(),
      metadata: track.getMetadata(),
    };
  }

  private toEntity(dto: TrackDTO): Track {
    const { Track, TrackId, ArtistId, AlbumId, Duration, AudioQuality, Artwork, TrackSource } = require('../../../domain');

    const artwork = dto.artworkUri
      ? Artwork.create(dto.artworkUri, dto.artworkWidth, dto.artworkHeight, dto.artworkMimeType, dto.artworkSize)
      : null;

    const audioQuality = AudioQuality.create(
      dto.audioQualityCodec as any,
      dto.audioQualityBitrate,
      dto.audioQualitySampleRate,
      dto.audioQualityBitDepth,
    );

    return Track.reconstruct({
      id: TrackId.create(dto.id),
      title: dto.title,
      artists: dto.artistIds.map((id) => ArtistId.create(id)),
      albumId: dto.albumId ? AlbumId.create(dto.albumId) : null,
      duration: Duration.fromMilliseconds(dto.durationMs),
      trackNumber: dto.trackNumber,
      discNumber: dto.discNumber,
      genre: dto.genre,
      year: dto.year,
      artwork,
      audioQuality,
      filePath: dto.filePath,
      streamUrl: dto.streamUrl,
      source: dto.source as TrackSource,
      isFavorite: dto.isFavorite,
      playCount: dto.playCount,
      lastPlayedAt: dto.lastPlayedAt ? new Date(dto.lastPlayedAt) : null,
      dateAdded: new Date(dto.dateAdded),
      dateModified: new Date(dto.dateModified),
      metadata: dto.metadata,
    });
  }
}