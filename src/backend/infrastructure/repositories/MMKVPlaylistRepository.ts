import { PlaylistRepository, PlaylistFilter, PlaylistSortOptions, PaginationOptions, PaginatedResult } from '../../../domain/repositories/PlaylistRepository';
import { Playlist } from '../../../domain/entities/Playlist';
import { PlaylistId } from '../../../domain/value_objects/PlaylistId';
import { BaseMMKVRepository } from './BaseMMKVRepository';
import { StoragePort } from '../../../application/ports/StoragePort';

interface PlaylistDTO {
  id: string;
  name: string;
  description: string | null;
  type: string;
  ownerId: string | null;
  artworkUri: string | null;
  artworkWidth: number;
  artworkHeight: number;
  artworkMimeType: string;
  artworkSize: number;
  trackIds: string[];
  totalDurationMs: number;
  isPublic: boolean;
  isCollaborative: boolean;
  sortOrder: number;
  dateAdded: string;
  dateModified: string;
  metadata: Record<string, unknown>;
}

export class MMKVPlaylistRepository extends BaseMMKVRepository<PlaylistDTO> implements PlaylistRepository {
  constructor(storage: StoragePort) {
    super(storage, 'playlists');
  }

  async findById(id: PlaylistId): Promise<Playlist | null> {
    const dto = await super.findById(id.getValue());
    return dto ? this.toEntity(dto) : null;
  }

  async findByIds(ids: PlaylistId[]): Promise<Playlist[]> {
    const dtos = await super.findByIds(ids.map((id) => id.getValue()));
    return dtos.map((dto) => this.toEntity(dto));
  }

  async findAll(
    filter?: PlaylistFilter,
    sort?: PlaylistSortOptions,
    pagination?: PaginationOptions,
  ): Promise<PaginatedResult<Playlist>> {
    let playlists = await this.findAll();

    if (filter) {
      playlists = this.applyFilter(playlists, filter);
    }

    if (sort) {
      playlists = this.applySort(playlists, sort);
    }

    const total = playlists.length;

    if (pagination) {
      const start = pagination.offset;
      const end = start + pagination.limit;
      playlists = playlists.slice(start, end);
    }

    return {
      items: playlists,
      total,
      offset: pagination?.offset ?? 0,
      limit: pagination?.limit ?? total,
      hasMore: pagination ? pagination.offset + pagination.limit < total : false,
    };
  }

  async findByOwner(ownerId: string, pagination?: PaginationOptions): Promise<PaginatedResult<Playlist>> {
    return this.findAll({ ownerId }, { field: 'sortOrder', direction: 'asc' }, pagination);
  }

  async findPublic(pagination?: PaginationOptions): Promise<PaginatedResult<Playlist>> {
    return this.findAll({ isPublic: true }, { field: 'dateAdded', direction: 'desc' }, pagination);
  }

  async search(
    query: string,
    filter?: PlaylistFilter,
    pagination?: PaginationOptions,
  ): Promise<PaginatedResult<Playlist>> {
    const allPlaylists = await this.findAll(filter);
    const lowerQuery = query.toLowerCase();

    const filtered = allPlaylists.items.filter((playlist) =>
      playlist.getName().toLowerCase().includes(lowerQuery),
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

  async getSystemPlaylists(): Promise<Playlist[]> {
    const allPlaylists = await this.findAll();
    return allPlaylists.filter((p) => p.getType() === 'system');
  }

  async save(playlist: Playlist): Promise<void> {
    await super.save(this.toDTO(playlist));
  }

  async saveMany(playlists: Playlist[]): Promise<void> {
    await super.saveMany(playlists.map((p) => this.toDTO(p)));
  }

  async delete(id: PlaylistId): Promise<void> {
    await super.delete(id.getValue());
  }

  async count(filter?: PlaylistFilter): Promise<number> {
    if (!filter) return super.count();
    const playlists = await this.findAll(filter);
    return playlists.length;
  }

  private applyFilter(playlists: Playlist[], filter: PlaylistFilter): Playlist[] {
    return playlists.filter((playlist) => {
      if (filter.type && playlist.getType() !== filter.type) return false;
      if (filter.ownerId && playlist.getOwnerId() !== filter.ownerId) return false;
      if (filter.isPublic !== undefined && playlist.isPublic() !== filter.isPublic) return false;
      if (filter.searchQuery) {
        const query = filter.searchQuery.toLowerCase();
        if (!playlist.getName().toLowerCase().includes(query)) return false;
      }
      return true;
    });
  }

  private applySort(playlists: Playlist[], sort: PlaylistSortOptions): Playlist[] {
    const direction = sort.direction === 'asc' ? 1 : -1;
    return [...playlists].sort((a, b) => {
      let aVal: any;
      let bVal: any;

      switch (sort.field) {
        case 'name':
          aVal = a.getName().toLowerCase();
          bVal = b.getName().toLowerCase();
          break;
        case 'dateAdded':
          aVal = a.getDateAdded().getTime();
          bVal = b.getDateAdded().getTime();
          break;
        case 'dateModified':
          aVal = a.getDateModified().getTime();
          bVal = b.getDateModified().getTime();
          break;
        case 'trackCount':
          aVal = a.getTrackCount();
          bVal = b.getTrackCount();
          break;
        case 'sortOrder':
          aVal = a.getSortOrder();
          bVal = b.getSortOrder();
          break;
        default:
          return 0;
      }

      if (aVal < bVal) return -1 * direction;
      if (aVal > bVal) return 1 * direction;
      return 0;
    });
  }

  private toDTO(playlist: Playlist): PlaylistDTO {
    const artwork = playlist.getArtwork();
    const { Duration } = require('../../../domain');

    return {
      id: playlist.getId().getValue(),
      name: playlist.getName(),
      description: playlist.getDescription(),
      type: playlist.getType(),
      ownerId: playlist.getOwnerId(),
      artworkUri: artwork?.getUri() ?? null,
      artworkWidth: artwork?.getWidth() ?? 0,
      artworkHeight: artwork?.getHeight() ?? 0,
      artworkMimeType: artwork?.getMimeType() ?? '',
      artworkSize: artwork?.getSize() ?? 0,
      trackIds: playlist.getTrackIds(),
      totalDurationMs: playlist.getTotalDuration().getMilliseconds(),
      isPublic: playlist.isPublic(),
      isCollaborative: playlist.isCollaborative(),
      sortOrder: playlist.getSortOrder(),
      dateAdded: playlist.getDateAdded().toISOString(),
      dateModified: playlist.getDateModified().toISOString(),
      metadata: playlist.getMetadata(),
    };
  }

  private toEntity(dto: PlaylistDTO): Playlist {
    const { Playlist, PlaylistId, Artwork, Duration, PlaylistType } = require('../../../domain');

    const artwork = dto.artworkUri
      ? Artwork.create(dto.artworkUri, dto.artworkWidth, dto.artworkHeight, dto.artworkMimeType, dto.artworkSize)
      : null;

    return Playlist.reconstruct({
      id: PlaylistId.create(dto.id),
      name: dto.name,
      description: dto.description,
      type: dto.type as PlaylistType,
      ownerId: dto.ownerId,
      artwork,
      trackIds: dto.trackIds,
      totalDuration: Duration.fromMilliseconds(dto.totalDurationMs),
      isPublic: dto.isPublic,
      isCollaborative: dto.isCollaborative,
      sortOrder: dto.sortOrder,
      dateAdded: new Date(dto.dateAdded),
      dateModified: new Date(dto.dateModified),
      metadata: dto.metadata,
    });
  }
}