export type MoodFilter = 'All' | 'Workout' | 'Focus' | 'Chill' | 'Commute' | 'Energy';

export type AppTab = 'home' | 'search' | 'library' | 'playing';

export type OverlayScreen = 'none' | 'queue' | 'edit';

export type QueueTab = 'up-next' | 'autoplay' | 'history';

export type RepeatMode = 'off' | 'all' | 'one';

export interface LyricsLine {
  time: number;
  text: string;
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  releaseType?: 'Single' | 'EP' | 'LP' | 'Local';
  trackCountLabel?: string;
  year: number;
  trackNumber: number;
  bpm: number;
  durationSeconds: number;
  artworkUrl: string;
  originalArtworkUrl: string;
  genre: string;
  moods: MoodFilter[];
  moodTags: string[];
  explicit: boolean;
  masteredForResonance: boolean;
  losslessSpec: string;
  isFavorite: boolean;
  playlistContext: string;
  baseFreq: number;
  audioObjectUrl?: string;
  isLocalFile?: boolean;
  lyrics: LyricsLine[];
}

export interface CuratedMix {
  id: string;
  title: string;
  subtitle: string;
  artworkUrl: string;
  moods: MoodFilter[];
  trackIds: string[];
  section: 'jump-back-in' | 'made-for-you' | 'heavy-rotation';
  curatorNote?: string;
}

export interface AudioDevice {
  id: string;
  name: string;
  spec: string;
  icon: string;
}

export interface UserPlaylist {
  id: string;
  title: string;
  description?: string;
  artworkUrl?: string;
  trackIds: string[];
  createdAt: number;
  updatedAt: number;
}
