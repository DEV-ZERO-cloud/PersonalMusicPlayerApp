import { Artist } from '../entities/Artist';
import { ArtistId } from '../value_objects/ArtistId';
import { PaginationOptions, PaginatedResult } from './TrackRepository';

export interface ArtistFilter {
  searchQuery?: string;
  genre?: string;
}

export interface ArtistSortOptions {
  field: 'name' | 'trackCount' | 'albumCount' | 'dateAdded';
  direction: 'asc' | 'desc';
}

export interface ArtistRepository {
  findById(id: ArtistId): Promise<Artist | null>;
  findByIds(ids: ArtistId[]): Promise<Artist[]>;
  findAll(filter?: ArtistFilter, sort?: ArtistSortOptions, pagination?: PaginationOptions): Promise<PaginatedResult<Artist>>;
  search(query: string, filter?: ArtistFilter, pagination?: PaginationOptions): Promise<PaginatedResult<Artist>>;
  findByGenre(genre: string, pagination?: PaginationOptions): Promise<PaginatedResult<Artist>>;
  getTopArtists(limit: number): Promise<Artist[]>;
  save(artist: Artist): Promise<void>;
  saveMany(artists: Artist[]): Promise<void>;
  delete(id: ArtistId): Promise<void>;
  count(filter?: ArtistFilter): Promise<number>;
  getGenres(): Promise<string[]>;
}