import {
  AudioPlayerPort,
  PlaybackStatusChangeListener,
  PositionChangeListener,
  ErrorListener,
  CompletionListener,
  AudioSessionCategory,
} from '../../application/ports/AudioPlayerPort';
import { PlaybackStatus } from '../../../domain/entities/PlaybackState';

let TrackPlayer: any;

try {
  TrackPlayer = require('react-native-track-player');
} catch (error) {
  console.warn('react-native-track-player not available');
}

export class TrackPlayerAdapter implements AudioPlayerPort {
  private statusListeners: Set<PlaybackStatusChangeListener> = new Set();
  private positionListeners: Set<PositionChangeListener> = new Set();
  private errorListeners: Set<ErrorListener> = new Set();
  private completionListeners: Set<CompletionListener> = new Set();
  private currentTrackId: string | null = null;
  private isInitialized = false;
  private positionUpdateInterval: ReturnType<typeof setInterval> | null = null;

  async initialize(): Promise<void> {
    if (this.isInitialized || !TrackPlayer) return;

    try {
      await TrackPlayer.setupPlayer({});
      await this.setAudioSessionCategory(AudioSessionCategory.PLAYBACK);
      this.setupEventListeners();
      this.isInitialized = true;
    } catch (error) {
      console.error('Failed to initialize TrackPlayer:', error);
      throw error;
    }
  }

  private setupEventListeners(): void {
    TrackPlayer.addEventListener('playback-state', (state: any) => {
      const status = this.mapStateToPlaybackStatus(state.state);
      this.notifyStatusChange(status);

      if (state.state === 'ended') {
        this.notifyCompletion();
      } else if (state.state === 'error') {
        this.notifyError(state.error || 'Playback error');
      }
    });

    TrackPlayer.addEventListener('playback-error', (error: any) => {
      this.notifyError(error.error || 'Playback error');
    });

    TrackPlayer.addEventListener('playback-queue-ended', () => {
      this.notifyCompletion();
    });
  }

  private mapStateToPlaybackStatus(state: string): PlaybackStatus {
    switch (state) {
      case 'playing':
        return PlaybackStatus.PLAYING;
      case 'paused':
        return PlaybackStatus.PAUSED;
      case 'stopped':
        return PlaybackStatus.STOPPED;
      case 'buffering':
        return PlaybackStatus.BUFFERING;
      case 'error':
        return PlaybackStatus.ERROR;
      default:
        return PlaybackStatus.STOPPED;
    }
  }

  private notifyStatusChange(status: PlaybackStatus): void {
    for (const listener of this.statusListeners) {
      try {
        listener(status);
      } catch (error) {
        console.error('Status listener error:', error);
      }
    }
  }

  private notifyPositionChange(positionMs: number): void {
    for (const listener of this.positionListeners) {
      try {
        listener(positionMs);
      } catch (error) {
        console.error('Position listener error:', error);
      }
    }
  }

  private notifyError(error: string): void {
    for (const listener of this.errorListeners) {
      try {
        listener(error);
      } catch (error) {
        console.error('Error listener error:', error);
      }
    }
  }

  private notifyCompletion(): void {
    for (const listener of this.completionListeners) {
      try {
        listener();
      } catch (error) {
        console.error('Completion listener error:', error);
      }
    }
  }

  private startPositionUpdates(): void {
    this.stopPositionUpdates();
    this.positionUpdateInterval = setInterval(async () => {
      try {
        const position = await this.getPosition();
        this.notifyPositionChange(position);
      } catch (error) {
        console.error('Position update error:', error);
      }
    }, 500);
  }

  private stopPositionUpdates(): void {
    if (this.positionUpdateInterval) {
      clearInterval(this.positionUpdateInterval);
      this.positionUpdateInterval = null;
    }
  }

  async load(source: string): Promise<void> {
    if (!TrackPlayer) throw new Error('TrackPlayer not available');
    await this.initialize();

    this.currentTrackId = null;
    await TrackPlayer.reset();
    await TrackPlayer.add({ url: source, id: `track_${Date.now()}` });
    this.startPositionUpdates();
  }

  async play(): Promise<void> {
    if (!TrackPlayer) throw new Error('TrackPlayer not available');
    await this.initialize();
    await TrackPlayer.play();
  }

  async pause(): Promise<void> {
    if (!TrackPlayer) throw new Error('TrackPlayer not available');
    await TrackPlayer.pause();
  }

  async stop(): Promise<void> {
    if (!TrackPlayer) throw new Error('TrackPlayer not available');
    this.stopPositionUpdates();
    await TrackPlayer.stop();
    await TrackPlayer.reset();
    this.currentTrackId = null;
  }

  async seek(positionMs: number): Promise<void> {
    if (!TrackPlayer) throw new Error('TrackPlayer not available');
    await TrackPlayer.seekTo(positionMs / 1000);
  }

  async setVolume(volume: number): Promise<void> {
    if (!TrackPlayer) throw new Error('TrackPlayer not available');
    await TrackPlayer.setVolume(volume);
  }

  async setMuted(muted: boolean): Promise<void> {
    if (!TrackPlayer) throw new Error('TrackPlayer not available');
    await TrackPlayer.setVolume(muted ? 0 : 1);
  }

  async setPlaybackRate(rate: number): Promise<void> {
    if (!TrackPlayer) throw new Error('TrackPlayer not available');
    await TrackPlayer.setRate(rate);
  }

  async getPosition(): Promise<number> {
    if (!TrackPlayer) throw new Error('TrackPlayer not available');
    const position = await TrackPlayer.getProgress();
    return position * 1000;
  }

  async getDuration(): Promise<number> {
    if (!TrackPlayer) throw new Error('TrackPlayer not available');
    const duration = await TrackPlayer.getDuration();
    return duration * 1000;
  }

  async getBufferedPosition(): Promise<number> {
    if (!TrackPlayer) throw new Error('TrackPlayer not available');
    const buffered = await TrackPlayer.getBufferedPosition();
    return buffered * 1000;
  }

  onPlaybackStatusChange(listener: PlaybackStatusChangeListener): () => void {
    this.statusListeners.add(listener);
    return () => this.statusListeners.delete(listener);
  }

  onPlaybackPositionChange(listener: PositionChangeListener): () => void {
    this.positionListeners.add(listener);
    return () => this.positionListeners.delete(listener);
  }

  onPlaybackError(listener: ErrorListener): () => void {
    this.errorListeners.add(listener);
    return () => this.errorListeners.delete(listener);
  }

  onPlaybackComplete(listener: CompletionListener): () => void {
    this.completionListeners.add(listener);
    return () => this.completionListeners.delete(listener);
  }

  async prepareNext(source: string): Promise<void> {
    if (!TrackPlayer) throw new Error('TrackPlayer not available');
    await TrackPlayer.add({ url: source, id: `next_${Date.now()}` }, -1);
  }

  async setAudioSessionCategory(category: AudioSessionCategory): Promise<void> {
    if (!TrackPlayer) throw new Error('TrackPlayer not available');
    const categoryMap: Record<AudioSessionCategory, string> = {
      [AudioSessionCategory.PLAYBACK]: 'Playback',
      [AudioSessionCategory.PLAY_AND_RECORD]: 'PlayAndRecord',
      [AudioSessionCategory.RECORD]: 'Record',
      [AudioSessionCategory.AMBIENT]: 'Ambient',
      [AudioSessionCategory.SOLO_AMBIENT]: 'SoloAmbient',
    };
    await TrackPlayer.updateOptions({ android: { audioSessionCategory: categoryMap[category] } });
  }

  getCurrentTrackId(): string | null {
    return this.currentTrackId;
  }

  setCurrentTrackId(trackId: string | null): void {
    this.currentTrackId = trackId;
  }

  async destroy(): Promise<void> {
    this.stopPositionUpdates();
    this.statusListeners.clear();
    this.positionListeners.clear();
    this.errorListeners.clear();
    this.completionListeners.clear();

    if (TrackPlayer && this.isInitialized) {
      await TrackPlayer.reset();
      this.isInitialized = false;
    }
  }

  isReady(): boolean {
    return this.isInitialized;
  }
}