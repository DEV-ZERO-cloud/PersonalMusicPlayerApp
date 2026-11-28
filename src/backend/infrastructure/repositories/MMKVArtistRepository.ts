import { ArtistRepository, ArtistFilter, ArtistSortOptions, PaginationOptions, PaginatedResult } from '../../../domain/repositories/ArtistRepository';
import { Artist } from '../../../domain/entities/Artist';
import { ArtistId } from '../../../domain/value_objects/ArtistId';
import { BaseMMKVRepository } from './BaseMMKVRepository';
import { StoragePort } from '../../../application/ports/StoragePort';

interface ArtistDTO {
  id: string;
  name: string;
  sortName: string | null;
  artworkUri: string | null;
  artworkWidth: number;
  artworkHeight: number;
  artworkMimeType: string;
  artworkSize: number;
  genres: string[];
  biography: string | null;
  trackCount: number;
  albumCount: number;
  dateAdded: string;
  dateModified: string;
  metadata: Record<string, unknown>;
}

export class MMKVArtistRepository extends BaseMMKVRepository<ArtistDTO> implements ArtistRepository {
  constructor(storage: StoragePort) {
    super(storage, 'artists');
  }

  async findById(id: ArtistId): Promise<Artist | null> {
    const dto = await super.findById(id.getValue());
    return dto ? this.toEntity(dto) : null;
  }

  async findByIds(ids: ArtistId[]): Promise<Artist[]> {
    const dtos = await super.findByIds(ids.map((id) => id.getValue()));
    return dtos.map((dto) => this.toEntity(dto));
  }

  async findAll(
    filter?: ArtistFilter,
    sort?: ArtistSortOptions,
    pagination?: PaginationOptions,
  ): Promise<PaginatedResult<Artist>> {
    let artists = await this.findAll();

    if (filter) {
      artists = this.applyFilter(artists, filter);
    }

    if (sort) {
      artists = this.applySort(artists, sort);
    }

    const total = artists.length;

    if (pagination) {
      const start = pagination.offset;
      const end = start + pagination.limit;
      artists = artists.slice(start, end);
    }

    return {
      items: artists,
      total,
      offset: pagination?.offset ?? 0,
      limit: pagination?.limit ?? total,
      hasMore: pagination ? pagination.offset + pagination.limit < total : false,
    };
  }

  async search(
    query: string,
    filter?: ArtistFilter,
    pagination?: PaginationOptions,
  ): Promise<PaginatedResult<Artist>> {
    const allArtists = await this.findAll(filter);
    const lowerQuery = query.toLowerCase();

    const filtered = allArtists.items.filter((artist) =>
      artist.getName().toLowerCase().includes(lowerQuery),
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

  async findByGenre(genre: string, pagination?: PaginationOptions): Promise<PaginatedResult<Artist>> {
    return this.findAll({ genre }, { field: 'name', direction: 'asc' }, pagination);
  }

  async getTopArtists(limit: number): Promise<Artist[]> {
    const result = await this.findAll(undefined, { field: 'trackCount', direction: 'desc' }, { offset: 0, limit });
    return result.items;
  }

  async save(artist: Artist): Promise<void> {
    await super.save(this.toDTO(artist));
  }

  async saveMany(artists: Artist[]): Promise<void> {
    await super.saveMany(artists.map((a) => this.toDTO(a)));
  }

  async delete(id: ArtistId): Promise<void> {
    await super.delete(id.getValue());
  }

  async count(filter?: ArtistFilter): Promise<number> {
    if (!filter) return super.count();
    const artists = await this.findAll(filter);
    return artists.length;
  }

  async getGenres(): Promise<string[]> {
    const artists = await this.findAll();
    const genres = new Set<string>();
    for (const artist of artists) {
      for (const genre of artist.getGenres()) {
        genres.add(genre);
      }
    }
    return Array.from(genres).sort();
  }

  private applyFilter(artists: Artist[], filter: ArtistFilter): Artist[] {
    return artists.filter((artist) => {
      if (filter.searchQuery) {
        const query = filter.searchQuery.toLowerCase();
        if (!artist.getName().toLowerCase().includes(query)) return false;
      }
      if (filter.genre && !artist.getGenres().includes(filter.genre)) return false;
      return true;
    });
  }

  private applySort(artists: Artist[], sort: ArtistSortOptions): Artist[] {
    const direction = sort.direction === 'asc' ? 1 : -1;
    return [...artists].sort((a, b) => {
      let aVal: any;
      let bVal: any;

      switch (sort.field) {
        case 'name':
          aVal = a.getName().toLowerCase();
          bVal = b.getName().toLowerCase();
          break;
        case 'trackCount':
          aVal = a.getTrackCount();
          bVal = b.getTrackCount();
          break;
        case 'albumCount':
          aVal = a.getAlbumCount();
          bVal = b.getAlbumCount();
          break;
        case 'dateAdded':
          aVal = a.getDateAdded().getTime();
          bVal = b.getDateAdded().getTime();
          break;
        default:
          return 0;
      }

      if (aVal < bVal) return -1 * direction;
      if (aVal > bVal) return 1 * direction;
      return 0;
    });
  }

  private toDTO(artist: Artist): ArtistDTO {
    const artwork = artist.getArtwork();

    return {
      id: artist.getId().getValue(),
      name: artist.getName(),
      sortName: artist.getSortName(),
      artworkUri: artwork?.getUri() ?? null,
      artworkWidth: artwork?.getWidth() ?? 0,
      artworkHeight: artwork?.getHeight() ?? 0,
      artworkMimeType: artwork?.getMimeType() ?? '',
      artworkSize: artwork?.getSize() ?? 0,
      genres: artist.getGenres(),
      biography: artist.getBiography(),
      trackCount: artist.getTrackCount(),
      albumCount: artist.getAlbumCount(),
      dateAdded: artist.getDateAdded().toISOString(),
      dateModified: artist.getDateModified().toISOString(),
      metadata: artist.getMetadata(),
    };
  }

  private toEntity(dto: ArtistDTO): Artist {
    const { Artist, ArtistId, Artwork } = require('../../../domain');

    const artwork = dto.artworkUri
      ? Artwork.create(dto.artworkUri, dto.artworkWidth, dto.artworkHeight, dto.artworkMimeType, dto.artworkSize)
      : null;

    return Artist.reconstruct({
      id: ArtistId.create(dto.id),
      name: dto.name,
      sortName: dto.sortName,
      artwork,
      genres: dto.genres,
      biography: dto.biography,
      trackCount: dto.trackCount,
      albumCount: dto.albumCount,
      dateAdded: new Date(dto.dateAdded),
      dateModified: new Date(dto.dateModified),
      metadata: dto.metadata,
    });
  }
}