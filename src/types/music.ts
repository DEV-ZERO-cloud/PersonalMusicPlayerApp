export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  albumArtist?: string;
  duration: number;
  artwork?: string;
  trackNumber?: number;
  discNumber?: number;
  year?: number;
  genre?: string;
  explicit?: boolean;
  compilation?: boolean;
  filePath: string;
  dateAdded: number;
  playCount: number;
  lastPlayed?: number;
  liked?: boolean;
}

export interface Album {
  id: string;
  title: string;
  artist: string;
  artistId?: string;
  artwork?: string;
  year?: number;
  genre?: string;
  trackCount: number;
  duration: number;
  dateAdded: number;
  tracks: Track[];
}

export interface Artist {
  id: string;
  name: string;
  artwork?: string;
  albumCount: number;
  trackCount: number;
  genres: string[];
}

export interface Playlist {
  id: string;
  name: string;
  description?: string;
  artwork?: string;
  trackIds: string[];
  trackCount: number;
  duration: number;
  dateCreated: number;
  dateModified: number;
  isSmart?: boolean;
  smartRules?: SmartRule[];
}

export interface SmartRule {
  field: 'genre' | 'artist' | 'album' | 'year' | 'rating' | 'playCount' | 'dateAdded';
  operator: 'equals' | 'notEquals' | 'contains' | 'notContains' | 'greaterThan' | 'lessThan';
  value: string | number;
}

export interface QueueItem {
  track: Track;
  addedAt: number;
  source: 'manual' | 'autoplay' | 'history';
}

export interface PlayerState {
  currentTrack: Track | null;
  queue: QueueItem[];
  currentIndex: number;
  playing: boolean;
  progress: number;
  duration: number;
  volume: number;
  repeatMode: 'off' | 'all' | 'one';
  shuffle: boolean;
  muted: boolean;
}

export interface LibraryState {
  tracks: Track[];
  albums: Album[];
  artists: Artist[];
  playlists: Playlist[];
  favorites: string[];
  recentlyPlayed: string[];
  searchIndex: SearchIndex;
}

export interface SearchIndex {
  tracks: Map<string, string[]>;
  artists: Map<string, string[]>;
  albums: Map<string, string[]>;
  playlists: Map<string, string[]>;
}

export interface UIState {
  currentScreen: Screen;
  miniPlayerVisible: boolean;
  miniPlayerExpanded: boolean;
  modals: Record<string, boolean>;
  sheets: Record<string, { open: boolean; data?: any }>;
  toasts: Array<{ id: string; message: string; type: string }>;
}

export type Screen = 'home' | 'search' | 'library' | 'player' | 'queue' | 'edit' | 'album-detail' | 'artist-detail' | 'playlist-detail' | 'settings';

export interface AppSettings {
  theme: 'dark' | 'light' | 'system';
  equalizer: EqualizerPreset;
  crossfade: boolean;
  crossfadeDuration: number;
  gaplessPlayback: boolean;
  normalization: boolean;
  downloadQuality: 'high' | 'lossless' | 'hifi';
  streamingQuality: 'high' | 'lossless' | 'hifi';
  cellularStreaming: boolean;
  cellularDownload: boolean;
  notifications: boolean;
  lyrics: boolean;
  explicitContent: boolean;
}

export type EqualizerPreset =
  | 'flat'
  | 'bass-booster'
  | 'classical'
  | 'dance'
  | 'deep'
  | 'electronic'
  | 'hip-hop'
  | 'jazz'
  | 'latin'
  | 'loudness'
  | 'lounge'
  | 'piano'
  | 'pop'
  | 'rnb'
  | 'rock'
  | 'small-speakers'
  | 'spoken-word'
  | 'treble-booster'
  | 'vocal-booster'
  | 'custom';

export interface EqualizerBand {
  frequency: number;
  gain: number;
}

export interface AudioOutput {
  id: string;
  name: string;
  type: 'builtin' | 'bluetooth' | 'airplay' | 'usb' | 'hdmi';
  isActive: boolean;
  quality?: string;
  sampleRate?: number;
  bitDepth?: number;
}

export interface LyricLine {
  time: number;
  text: string;
}

export interface Lyrics {
  trackId: string;
  synced: boolean;
  lines: LyricLine[];
  language?: string;
  source?: string;
}