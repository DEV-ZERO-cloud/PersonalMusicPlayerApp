import { useState, useCallback, useEffect } from 'react';
import { container } from '../../backend/di/container';
import { TOKENS } from '../../backend/di/tokens';
import { TrackRepository, TrackFilter, PaginationOptions } from '../../backend/domain/repositories/TrackRepository';
import { ArtistRepository, ArtistFilter } from '../../backend/domain/repositories/ArtistRepository';
import { AlbumRepository, AlbumFilter } from '../../backend/domain/repositories/AlbumRepository';
import { PlaylistRepository, PlaylistFilter } from '../../backend/domain/repositories/PlaylistRepository';

export interface SearchResult {
  tracks: any[];
  artists: any[];
  albums: any[];
  playlists: any[];
}

export function useSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult>({ tracks: [], artists: [], albums: [], playlists: [] });
  const [loading, setLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  const trackRepo = container.resolve<TrackRepository>(TOKENS.TrackRepository);
  const artistRepo = container.resolve<ArtistRepository>(TOKENS.ArtistRepository);
  const albumRepo = container.resolve<AlbumRepository>(TOKENS.AlbumRepository);
  const playlistRepo = container.resolve<PlaylistRepository>(TOKENS.PlaylistRepository);

  const search = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults({ tracks: [], artists: [], albums: [], playlists: [] });
      return;
    }

    setLoading(true);
    try {
      const [tracks, artists, albums, playlists] = await Promise.all([
        trackRepo.search(searchQuery),
        artistRepo.search(searchQuery),
        albumRepo.search(searchQuery),
        playlistRepo.search(searchQuery),
      ]);

      setResults({
        tracks: tracks.items,
        artists: artists.items,
        albums: albums.items,
        playlists: playlists.items,
      });

      setRecentSearches((prev) => {
        const filtered = prev.filter((s) => s !== searchQuery);
        return [searchQuery, ...filtered].slice(0, 10);
      });
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  }, [trackRepo, artistRepo, albumRepo, playlistRepo]);

  useEffect(() => {
    const debounce = setTimeout(() => {
      search(query);
    }, 300);
    return () => clearTimeout(debounce);
  }, [query, search]);

  const clearRecentSearches = useCallback(() => {
    setRecentSearches([]);
  }, []);

  const removeRecentSearch = useCallback((searchToRemove: string) => {
    setRecentSearches((prev) => prev.filter((s) => s !== searchToRemove));
  }, []);

  return {
    query,
    setQuery,
    results,
    loading,
    recentSearches,
    search,
    clearRecentSearches,
    removeRecentSearch,
  };
}