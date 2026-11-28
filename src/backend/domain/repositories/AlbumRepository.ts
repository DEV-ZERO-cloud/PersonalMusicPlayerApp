import { Album } from '../entities/Album';
import { AlbumId } from '../value_objects/AlbumId';
import { ArtistId } from '../value_objects/ArtistId';
import { PaginationOptions, PaginatedResult } from './TrackRepository';

export interface AlbumFilter {
  artistId?: ArtistId;
  genre?: string;
  year?: number;
  isCompilation?: boolean;
  searchQuery?: string;
}

export interface AlbumSortOptions {
  field: 'title' | 'artist' | 'year' | 'dateAdded' | 'trackCount';
  direction: 'asc' | 'desc';
}

export interface AlbumRepository {
  findById(id: AlbumId): Promise<Album | null>;
  findByIds(ids: AlbumId[]): Promise<Album[]>;
  findAll(filter?: AlbumFilter, sort?: AlbumSortOptions, pagination?: PaginationOptions): Promise<PaginatedResult<Album>>;
  findByArtist(artistId: ArtistId, sort?: AlbumSortOptions, pagination?: PaginationOptions): Promise<PaginatedResult<Album>>;
  search(query: string, filter?: AlbumFilter, pagination?: PaginationOptions): Promise<PaginatedResult<Album>>;
  getRecent(limit: number): Promise<Album[]>;
  save(album: Album): Promise<void>;
  saveMany(albums: Album[]): Promise<void>;
  delete(id: AlbumId): Promise<void>;
  count(filter?: AlbumFilter): Promise<number>;
  getGenres(): Promise<string[]>;
  getYears(): Promise<number[]>;
}