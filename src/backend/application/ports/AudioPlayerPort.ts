import { Duration } from '../../../domain/value_objects/Duration';
import { PlaybackStatus } from '../../../domain/entities/PlaybackState';

export type PlaybackStatusChangeListener = (status: PlaybackStatus) => void;
export type PositionChangeListener = (positionMs: number) => void;
export type ErrorListener = (error: string) => void;
export type CompletionListener = () => void;

export interface AudioPlayerPort {
  load(source: string): Promise<void>;
  play(): Promise<void>;
  pause(): Promise<void>;
  stop(): Promise<void>;
  seek(positionMs: number): Promise<void>;
  setVolume(volume: number): Promise<void>;
  setMuted(muted: boolean): Promise<void>;
  setPlaybackRate(rate: number): Promise<void>;
  getPosition(): Promise<number>;
  getDuration(): Promise<number>;
  getBufferedPosition(): Promise<number>;

  onPlaybackStatusChange(listener: PlaybackStatusChangeListener): () => void;
  onPlaybackPositionChange(listener: PositionChangeListener): () => void;
  onPlaybackError(listener: ErrorListener): () => void;
  onPlaybackComplete(listener: CompletionListener): () => void;

  prepareNext(source: string): Promise<void>;
  setAudioSessionCategory(category: AudioSessionCategory): Promise<void>;

  getCurrentTrackId(): string | null;
  setCurrentTrackId(trackId: string | null): void;
}

export enum AudioSessionCategory {
  PLAYBACK = 'playback',
  PLAY_AND_RECORD = 'play_and_record',
  RECORD = 'record',
  AMBIENT = 'ambient',
  SOLO_AMBIENT = 'solo_ambient',
}

export interface AudioPlayerConfig {
  category: AudioSessionCategory;
  mode: AudioSessionMode;
  options: AudioSessionOptions;
}

export enum AudioSessionMode {
  DEFAULT = 'default',
  VOICE_CHAT = 'voice_chat',
  VIDEO_CHAT = 'video_chat',
  GAME_CHAT = 'game_chat',
  VIDEO_RECORDING = 'video_recording',
  MEASUREMENT = 'measurement',
  MOVIE_PLAYBACK = 'movie_playback',
}

export interface AudioSessionOptions {
  mixWithOthers: boolean;
  allowBluetooth: boolean;
  allowAirPlay: boolean;
  duckOthers: boolean;
  interruptSpokenAudioAndMixWithOthers: boolean;
}