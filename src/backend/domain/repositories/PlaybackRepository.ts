import { PlaybackState } from '../entities/PlaybackState';

export interface PlaybackRepository {
  getState(): Promise<PlaybackState>;
  saveState(state: PlaybackState): Promise<void>;
  clearState(): Promise<void>;
}