import { Playlist } from '../entities/Playlist';
import { PlaylistId } from '../value_objects/PlaylistId';
import { PaginationOptions, PaginatedResult } from './TrackRepository';

export interface PlaylistFilter {
  type?: Playlist['props']['type'];
  ownerId?: string;
  isPublic?: boolean;
  searchQuery?: string;
}

export interface PlaylistSortOptions {
  field: 'name' | 'dateAdded' | 'dateModified' | 'trackCount' | 'sortOrder';
  direction: 'asc' | 'desc';
}

export interface PlaylistRepository {
  findById(id: PlaylistId): Promise<Playlist | null>;
  findByIds(ids: PlaylistId[]): Promise<Playlist[]>;
  findAll(filter?: PlaylistFilter, sort?: PlaylistSortOptions, pagination?: PaginationOptions): Promise<PaginatedResult<Playlist>>;
  findByOwner(ownerId: string, pagination?: PaginationOptions): Promise<PaginatedResult<Playlist>>;
  findPublic(pagination?: PaginationOptions): Promise<PaginatedResult<Playlist>>;
  search(query: string, filter?: PlaylistFilter, pagination?: PaginationOptions): Promise<PaginatedResult<Playlist>>;
  getSystemPlaylists(): Promise<Playlist[]>;
  save(playlist: Playlist): Promise<void>;
  saveMany(playlists: Playlist[]): Promise<void>;
  delete(id: PlaylistId): Promise<void>;
  count(filter?: PlaylistFilter): Promise<number>;
}