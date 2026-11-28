import { AlbumRepository, AlbumFilter, AlbumSortOptions, PaginationOptions, PaginatedResult } from '../../../domain/repositories/AlbumRepository';
import { Album } from '../../../domain/entities/Album';
import { AlbumId } from '../../../domain/value_objects/AlbumId';
import { ArtistId } from '../../../domain/value_objects/ArtistId';
import { BaseMMKVRepository } from './BaseMMKVRepository';
import { StoragePort } from '../../../application/ports/StoragePort';

interface AlbumDTO {
  id: string;
  title: string;
  artistId: string;
  artistName: string;
  releaseDate: string | null;
  totalTracks: number;
  totalDurationMs: number;
  artworkUri: string | null;
  artworkWidth: number;
  artworkHeight: number;
  artworkMimeType: string;
  artworkSize: number;
  genres: string[];
  label: string | null;
  copyright: string | null;
  isCompilation: boolean;
  trackIds: string[];
  dateAdded: string;
  dateModified: string;
  metadata: Record<string, unknown>;
}

export class MMKVAlbumRepository extends BaseMMKVRepository<AlbumDTO> implements AlbumRepository {
  constructor(storage: StoragePort) {
    super(storage, 'albums');
  }

  async findById(id: AlbumId): Promise<Album | null> {
    const dto = await super.findById(id.getValue());
    return dto ? this.toEntity(dto) : null;
  }

  async findByIds(ids: AlbumId[]): Promise<Album[]> {
    const dtos = await super.findByIds(ids.map((id) => id.getValue()));
    return dtos.map((dto) => this.toEntity(dto));
  }

  async findAll(
    filter?: AlbumFilter,
    sort?: AlbumSortOptions,
    pagination?: PaginationOptions,
  ): Promise<PaginatedResult<Album>> {
    let albums = await this.findAll();

    if (filter) {
      albums = this.applyFilter(albums, filter);
    }

    if (sort) {
      albums = this.applySort(albums, sort);
    }

    const total = albums.length;

    if (pagination) {
      const start = pagination.offset;
      const end = start + pagination.limit;
      albums = albums.slice(start, end);
    }

    return {
      items: albums,
      total,
      offset: pagination?.offset ?? 0,
      limit: pagination?.limit ?? total,
      hasMore: pagination ? pagination.offset + pagination.limit < total : false,
    };
  }

  async findByArtist(
    artistId: ArtistId,
    sort?: AlbumSortOptions,
    pagination?: PaginationOptions,
  ): Promise<PaginatedResult<Album>> {
    return this.findAll({ artistId }, sort, pagination);
  }

  async search(
    query: string,
    filter?: AlbumFilter,
    pagination?: PaginationOptions,
  ): Promise<PaginatedResult<Album>> {
    const allAlbums = await this.findAll(filter);
    const lowerQuery = query.toLowerCase();

    const filtered = allAlbums.items.filter((album) =>
      album.getTitle().toLowerCase().includes(lowerQuery) ||
      album.getArtistName().toLowerCase().includes(lowerQuery),
    );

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

  async getRecent(limit: number): Promise<Album[]> {
    const result = await this.findAll(undefined, { field: 'dateAdded', direction: 'desc' }, { offset: 0, limit });
    return result.items;
  }

  async save(album: Album): Promise<void> {
    await super.save(this.toDTO(album));
  }

  async saveMany(albums: Album[]): Promise<void> {
    await super.saveMany(albums.map((a) => this.toDTO(a)));
  }

  async delete(id: AlbumId): Promise<void> {
    await super.delete(id.getValue());
  }

  async count(filter?: AlbumFilter): Promise<number> {
    if (!filter) return super.count();
    const albums = await this.findAll(filter);
    return albums.length;
  }

  async getGenres(): Promise<string[]> {
    const albums = await this.findAll();
    const genres = new Set<string>();
    for (const album of albums) {
      for (const genre of album.getGenres()) {
        genres.add(genre);
      }
    }
    return Array.from(genres).sort();
  }

  async getYears(): Promise<number[]> {
    const albums = await this.findAll();
    const years = new Set<number>();
    for (const album of albums) {
      const releaseDate = album.getReleaseDate();
      if (releaseDate) years.add(releaseDate.getFullYear());
    }
    return Array.from(years).sort((a, b) => b - a);
  }

  private applyFilter(albums: Album[], filter: AlbumFilter): Album[] {
    return albums.filter((album) => {
      if (filter.artistId && !album.getArtistId().equals(filter.artistId)) return false;
      if (filter.genre && !album.getGenres().includes(filter.genre)) return false;
      if (filter.year) {
        const releaseDate = album.getReleaseDate();
        if (!releaseDate || releaseDate.getFullYear() !== filter.year) return false;
      }
      if (filter.isCompilation !== undefined && album.isCompilation() !== filter.isCompilation) return false;
      if (filter.searchQuery) {
        const query = filter.searchQuery.toLowerCase();
        const matchesTitle = album.getTitle().toLowerCase().includes(query);
        const matchesArtist = album.getArtistName().toLowerCase().includes(query);
        if (!matchesTitle && !matchesArtist) return false;
      }
      return true;
    });
  }

  private applySort(albums: Album[], sort: AlbumSortOptions): Album[] {
    const direction = sort.direction === 'asc' ? 1 : -1;
    return [...albums].sort((a, b) => {
      let aVal: any;
      let bVal: any;

      switch (sort.field) {
        case 'title':
          aVal = a.getTitle().toLowerCase();
          bVal = b.getTitle().toLowerCase();
          break;
        case 'artist':
          aVal = a.getArtistName().toLowerCase();
          bVal = b.getArtistName().toLowerCase();
          break;
        case 'year':
          aVal = a.getReleaseDate()?.getFullYear() ?? 0;
          bVal = b.getReleaseDate()?.getFullYear() ?? 0;
          break;
        case 'dateAdded':
          aVal = a.getDateAdded().getTime();
          bVal = b.getDateAdded().getTime();
          break;
        case 'trackCount':
          aVal = a.getTotalTracks();
          bVal = b.getTotalTracks();
          break;
        default:
          return 0;
      }

      if (aVal < bVal) return -1 * direction;
      if (aVal > bVal) return 1 * direction;
      return 0;
    });
  }

  private toDTO(album: Album): AlbumDTO {
    const artwork = album.getArtwork();
    const { Duration } = require('../../../domain');

    return {
      id: album.getId().getValue(),
      title: album.getTitle(),
      artistId: album.getArtistId().getValue(),
      artistName: album.getArtistName(),
      releaseDate: album.getReleaseDate()?.toISOString() ?? null,
      totalTracks: album.getTotalTracks(),
      totalDurationMs: album.getTotalDuration().getMilliseconds(),
      artworkUri: artwork?.getUri() ?? null,
      artworkWidth: artwork?.getWidth() ?? 0,
      artworkHeight: artwork?.getHeight() ?? 0,
      artworkMimeType: artwork?.getMimeType() ?? '',
      artworkSize: artwork?.getSize() ?? 0,
      genres: album.getGenres(),
      label: album.getLabel(),
      copyright: album.getCopyright(),
      isCompilation: album.isCompilation(),
      trackIds: album.getTrackIds(),
      dateAdded: album.getDateAdded().toISOString(),
      dateModified: album.getDateModified().toISOString(),
      metadata: album.getMetadata(),
    };
  }

  private toEntity(dto: AlbumDTO): Album {
    const { Album, AlbumId, ArtistId, Artwork, Duration } = require('../../../domain');

    const artwork = dto.artworkUri
      ? Artwork.create(dto.artworkUri, dto.artworkWidth, dto.artworkHeight, dto.artworkMimeType, dto.artworkSize)
      : null;

    return Album.reconstruct({
      id: AlbumId.create(dto.id),
      title: dto.title,
      artistId: ArtistId.create(dto.artistId),
      artistName: dto.artistName,
      releaseDate: dto.releaseDate ? new Date(dto.releaseDate) : null,
      totalTracks: dto.totalTracks,
      totalDuration: Duration.fromMilliseconds(dto.totalDurationMs),
      artwork,
      genres: dto.genres,
      label: dto.label,
      copyright: dto.copyright,
      isCompilation: dto.isCompilation,
      trackIds: dto.trackIds,
      dateAdded: new Date(dto.dateAdded),
      dateModified: new Date(dto.dateModified),
      metadata: dto.metadata,
    });
  }
}