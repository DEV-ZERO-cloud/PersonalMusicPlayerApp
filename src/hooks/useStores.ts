import { usePlayerStore } from '../store/playerStore';
import { useLibraryStore } from '../store/libraryStore';
import { useUIStore } from '../store/uiStore';

export const usePlayer = () => usePlayerStore();
export const useLibrary = () => useLibraryStore();
export const useUI = () => useUIStore();

export const useCurrentTrack = () => usePlayerStore((state) => state.currentTrack);
export const useQueue = () => usePlayerStore((state) => state.queue);
export const usePlaying = () => usePlayerStore((state) => state.playing);
export const useProgress = () => usePlayerStore((state) => state.progress);
export const useVolume = () => usePlayerStore((state) => state.volume);
export const useRepeatMode = () => usePlayerStore((state) => state.repeatMode);
export const useShuffle = () => usePlayerStore((state) => state.shuffle);
export const useCurrentIndex = () => usePlayerStore((state) => state.currentIndex);

export const useTracks = () => useLibraryStore((state) => state.tracks);
export const useAlbums = () => useLibraryStore((state) => state.albums);
export const useArtists = () => useLibraryStore((state) => state.artists);
export const usePlaylists = () => useLibraryStore((state) => state.playlists);
export const useFavorites = () => useLibraryStore((state) => state.favorites);
export const useRecentlyPlayed = () => useLibraryStore((state) => state.recentlyPlayed);

export const useCurrentScreen = () => useUIStore((state) => state.currentScreen);
export const useMiniPlayerVisible = () => useUIStore((state) => state.miniPlayerVisible);
export const useMiniPlayerExpanded = () => useUIStore((state) => state.miniPlayerExpanded);
export const useToasts = () => useUIStore((state) => state.toasts);