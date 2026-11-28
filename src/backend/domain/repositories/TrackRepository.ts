import { Track } from '../entities/Track';
import { TrackId } from '../value_objects/TrackId';
import { ArtistId } from '../value_objects/ArtistId';
import { AlbumId } from '../value_objects/AlbumId';
import { Duration } from '../value_objects/Duration';

export interface TrackFilter {
  artistId?: ArtistId;
  albumId?: AlbumId;
  genre?: string;
  year?: number;
  isFavorite?: boolean;
  source?: Track['props']['source'];
  searchQuery?: string;
}

export interface TrackSortOptions {
  field: 'title' | 'artist' | 'album' | 'year' | 'dateAdded' | 'playCount' | 'duration';
  direction: 'asc' | 'desc';
}

export interface PaginationOptions {
  offset: number;
  limit: number;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  offset: number;
  limit: number;
  hasMore: boolean;
}

export interface TrackRepository {
  findById(id: TrackId): Promise<Track | null>;
  findByIds(ids: TrackId[]): Promise<Track[]>;
  findAll(filter?: TrackFilter, sort?: TrackSortOptions, pagination?: PaginationOptions): Promise<PaginatedResult<Track>>;
  findByArtist(artistId: ArtistId, sort?: TrackSortOptions, pagination?: PaginationOptions): Promise<PaginatedResult<Track>>;
  findByAlbum(albumId: AlbumId, sort?: TrackSortOptions): Promise<Track[]>;
  findFavorites(pagination?: PaginationOptions): Promise<PaginatedResult<Track>>;
  findRecent(limit: number): Promise<Track[]>;
  findMostPlayed(limit: number): Promise<Track[]>;
  search(query: string, filter?: TrackFilter, pagination?: PaginationOptions): Promise<PaginatedResult<Track>>;
  save(track: Track): Promise<void>;
  saveMany(tracks: Track[]): Promise<void>;
  delete(id: TrackId): Promise<void>;
  deleteMany(ids: TrackId[]): Promise<void>;
  count(filter?: TrackFilter): Promise<number>;
  getTotalDuration(filter?: TrackFilter): Promise<Duration>;
  getGenres(): Promise<string[]>;
  getYears(): Promise<number[]>;
}