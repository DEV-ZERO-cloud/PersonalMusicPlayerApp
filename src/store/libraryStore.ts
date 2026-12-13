import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LibraryState, Track, Album, Artist, Playlist } from '../types/music';
import { mockLibraryState, mockTracks, mockAlbums, mockArtists, mockPlaylists } from '../utils/mockData';

interface LibraryStore extends LibraryState {
  addTrack: (track: Track) => void;
  removeTrack: (trackId: string) => void;
  updateTrack: (trackId: string, updates: Partial<Track>) => void;
  getTrack: (trackId: string) => Track | undefined;
  getTracks: (filters?: { artist?: string; album?: string; genre?: string; liked?: boolean }) => Track[];
  search: (query: string) => { tracks: Track[]; albums: Album[]; artists: Artist[]; playlists: Playlist[] };
  addAlbum: (album: Album) => void;
  removeAlbum: (albumId: string) => void;
  addArtist: (artist: Artist) => void;
  removeArtist: (artistId: string) => void;
  addPlaylist: (playlist: Playlist) => void;
  updatePlaylist: (playlistId: string, updates: Partial<Playlist>) => void;
  removePlaylist: (playlistId: string) => void;
  addTrackToPlaylist: (playlistId: string, trackId: string) => void;
  removeTrackFromPlaylist: (playlistId: string, trackId: string) => void;
  reorderPlaylistTracks: (playlistId: string, fromIndex: number, toIndex: number) => void;
  toggleFavorite: (trackId: string) => void;
  isFavorite: (trackId: string) => boolean;
  addToRecentlyPlayed: (trackId: string) => void;
  getRecentlyPlayed: (limit?: number) => Track[];
  incrementPlayCount: (trackId: string) => void;
  updateLastPlayed: (trackId: string) => void;
  reset: () => void;
}

const buildSearchIndex = (tracks: Track[], albums: Album[], artists: Artist[], playlists: Playlist[]) => {
  const trackIndex = new Map<string, string[]>();
  const artistIndex = new Map<string, string[]>();
  const albumIndex = new Map<string, string[]>();
  const playlistIndex = new Map<string, string[]>();

  tracks.forEach((track) => {
    const terms = [track.title, track.artist, track.album].join(' ').toLowerCase().split(/\s+/);
    terms.forEach((term) => {
      if (term.length > 1) {
        const existing = trackIndex.get(term) || [];
        if (!existing.includes(track.id)) existing.push(track.id);
        trackIndex.set(term, existing);
      }
    });
  });

  artists.forEach((artist) => {
    const terms = artist.name.toLowerCase().split(/\s+/);
    terms.forEach((term) => {
      if (term.length > 1) {
        const existing = artistIndex.get(term) || [];
        if (!existing.includes(artist.id)) existing.push(artist.id);
        artistIndex.set(term, existing);
      }
    });
  });

  albums.forEach((album) => {
    const terms = [album.title, album.artist].join(' ').toLowerCase().split(/\s+/);
    terms.forEach((term) => {
      if (term.length > 1) {
        const existing = albumIndex.get(term) || [];
        if (!existing.includes(album.id)) existing.push(album.id);
        albumIndex.set(term, existing);
      }
    });
  });

  playlists.forEach((playlist) => {
    const terms = playlist.name.toLowerCase().split(/\s+/);
    terms.forEach((term) => {
      if (term.length > 1) {
        const existing = playlistIndex.get(term) || [];
        if (!existing.includes(playlist.id)) existing.push(playlist.id);
        playlistIndex.set(term, existing);
      }
    });
  });

  return { tracks: trackIndex, artists: artistIndex, albums: albumIndex, playlists: playlistIndex };
};

export const useLibraryStore = create<LibraryStore>()(
  persist(
    (set, get) => ({
      ...mockLibraryState,

      addTrack: (track) => set((state) => ({
        tracks: [track, ...state.tracks],
        searchIndex: buildSearchIndex([track, ...state.tracks], state.albums, state.artists, state.playlists),
      })),

      removeTrack: (trackId) => set((state) => ({
        tracks: state.tracks.filter((t) => t.id !== trackId),
        favorites: state.favorites.filter((id) => id !== trackId),
        recentlyPlayed: state.recentlyPlayed.filter((id) => id !== trackId),
        searchIndex: buildSearchIndex(
          state.tracks.filter((t) => t.id !== trackId),
          state.albums,
          state.artists,
          state.playlists
        ),
      })),

      updateTrack: (trackId, updates) => set((state) => ({
        tracks: state.tracks.map((t) => (t.id === trackId ? { ...t, ...updates } : t)),
        searchIndex: buildSearchIndex(
          state.tracks.map((t) => (t.id === trackId ? { ...t, ...updates } : t)),
          state.albums,
          state.artists,
          state.playlists
        ),
      })),

      getTrack: (trackId) => get().tracks.find((t) => t.id === trackId),

      getTracks: (filters) => {
        const { tracks } = get();
        return tracks.filter((track) => {
          if (filters?.artist && track.artist !== filters.artist) return false;
          if (filters?.album && track.album !== filters.album) return false;
          if (filters?.genre && track.genre !== filters.genre) return false;
          if (filters?.liked !== undefined && track.liked !== filters.liked) return false;
          return true;
        });
      },

      search: (query) => {
        const { searchIndex, tracks, albums, artists, playlists } = get();
        const terms = query.toLowerCase().split(/\s+/).filter((t) => t.length > 1);
        if (terms.length === 0) return { tracks: [], albums: [], artists: [], playlists: [] };

        const trackIds = new Set<string>();
        const albumIds = new Set<string>();
        const artistIds = new Set<string>();
        const playlistIds = new Set<string>();

        terms.forEach((term) => {
          searchIndex.tracks.get(term)?.forEach((id) => trackIds.add(id));
          searchIndex.albums.get(term)?.forEach((id) => albumIds.add(id));
          searchIndex.artists.get(term)?.forEach((id) => artistIds.add(id));
          searchIndex.playlists.get(term)?.forEach((id) => playlistIds.add(id));
        });

        return {
          tracks: Array.from(trackIds).map((id) => tracks.find((t) => t.id === id)).filter(Boolean) as Track[],
          albums: Array.from(albumIds).map((id) => albums.find((a) => a.id === id)).filter(Boolean) as Album[],
          artists: Array.from(artistIds).map((id) => artists.find((a) => a.id === id)).filter(Boolean) as Artist[],
          playlists: Array.from(playlistIds).map((id) => playlists.find((p) => p.id === id)).filter(Boolean) as Playlist[],
        };
      },

      addAlbum: (album) => set((state) => ({
        albums: [album, ...state.albums],
        searchIndex: buildSearchIndex(state.tracks, [album, ...state.albums], state.artists, state.playlists),
      })),

      removeAlbum: (albumId) => set((state) => ({
        albums: state.albums.filter((a) => a.id !== albumId),
        searchIndex: buildSearchIndex(state.tracks, state.albums.filter((a) => a.id !== albumId), state.artists, state.playlists),
      })),

      addArtist: (artist) => set((state) => ({
        artists: [artist, ...state.artists],
        searchIndex: buildSearchIndex(state.tracks, state.albums, [artist, ...state.artists], state.playlists),
      })),

      removeArtist: (artistId) => set((state) => ({
        artists: state.artists.filter((a) => a.id !== artistId),
        searchIndex: buildSearchIndex(state.tracks, state.albums, state.artists.filter((a) => a.id !== artistId), state.playlists),
      })),

      addPlaylist: (playlist) => set((state) => ({
        playlists: [playlist, ...state.playlists],
        searchIndex: buildSearchIndex(state.tracks, state.albums, state.artists, [playlist, ...state.playlists]),
      })),

      updatePlaylist: (playlistId, updates) => set((state) => ({
        playlists: state.playlists.map((p) => (p.id === playlistId ? { ...p, ...updates, dateModified: Date.now() } : p)),
        searchIndex: buildSearchIndex(state.tracks, state.albums, state.artists, state.playlists.map((p) => (p.id === playlistId ? { ...p, ...updates } : p))),
      })),

      removePlaylist: (playlistId) => set((state) => ({
        playlists: state.playlists.filter((p) => p.id !== playlistId),
        searchIndex: buildSearchIndex(state.tracks, state.albums, state.artists, state.playlists.filter((p) => p.id !== playlistId)),
      })),

      addTrackToPlaylist: (playlistId, trackId) => set((state) => ({
        playlists: state.playlists.map((p) =>
          p.id === playlistId && !p.trackIds.includes(trackId)
            ? { ...p, trackIds: [...p.trackIds, trackId], trackCount: p.trackCount + 1, dateModified: Date.now() }
            : p
        ),
      })),

      removeTrackFromPlaylist: (playlistId, trackId) => set((state) => ({
        playlists: state.playlists.map((p) =>
          p.id === playlistId
            ? { ...p, trackIds: p.trackIds.filter((id) => id !== trackId), trackCount: p.trackCount - 1, dateModified: Date.now() }
            : p
        ),
      })),

      reorderPlaylistTracks: (playlistId, fromIndex, toIndex) => set((state) => ({
        playlists: state.playlists.map((p) => {
          if (p.id !== playlistId) return p;
          const newTrackIds = [...p.trackIds];
          const [removed] = newTrackIds.splice(fromIndex, 1);
          newTrackIds.splice(toIndex, 0, removed);
          return { ...p, trackIds: newTrackIds, dateModified: Date.now() };
        }),
      })),

      toggleFavorite: (trackId) => set((state) => ({
        favorites: state.favorites.includes(trackId)
          ? state.favorites.filter((id) => id !== trackId)
          : [trackId, ...state.favorites],
        tracks: state.tracks.map((t) =>
          t.id === trackId ? { ...t, liked: !t.liked } : t
        ),
      })),

      isFavorite: (trackId) => get().favorites.includes(trackId),

      addToRecentlyPlayed: (trackId) => set((state) => ({
        recentlyPlayed: [trackId, ...state.recentlyPlayed.filter((id) => id !== trackId)].slice(0, 50),
      })),

      getRecentlyPlayed: (limit = 20) => {
        const { recentlyPlayed, tracks } = get();
        return recentlyPlayed.slice(0, limit).map((id) => tracks.find((t) => t.id === id)).filter(Boolean) as Track[];
      },

      incrementPlayCount: (trackId) => set((state) => ({
        tracks: state.tracks.map((t) =>
          t.id === trackId ? { ...t, playCount: t.playCount + 1 } : t
        ),
      })),

      updateLastPlayed: (trackId) => set((state) => ({
        tracks: state.tracks.map((t) =>
          t.id === trackId ? { ...t, lastPlayed: Date.now() } : t
        ),
      })),

      reset: () => set(mockLibraryState),
    }),
    {
      name: 'library-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        favorites: state.favorites,
        recentlyPlayed: state.recentlyPlayed,
        playlists: state.playlists,
      }),
    }
  )
);