import { TrackId } from '../value_objects/TrackId';
import { Duration } from '../value_objects/Duration';

export enum PlaybackStatus {
  STOPPED = 'stopped',
  PLAYING = 'playing',
  PAUSED = 'paused',
  BUFFERING = 'buffering',
  ERROR = 'error',
}

export interface PlaybackStateProps {
  status: PlaybackStatus;
  currentTrackId: TrackId | null;
  position: Duration;
  duration: Duration;
  volume: number;
  isMuted: boolean;
  playbackRate: number;
  error: string | null;
  lastUpdated: Date;
}

export class PlaybackState {
  private constructor(private readonly props: PlaybackStateProps) {}

  static create(): PlaybackState {
    return new PlaybackState({
      status: PlaybackStatus.STOPPED,
      currentTrackId: null,
      position: Duration.fromMilliseconds(0),
      duration: Duration.fromMilliseconds(0),
      volume: 1,
      isMuted: false,
      playbackRate: 1,
      error: null,
      lastUpdated: new Date(),
    });
  }

  static reconstruct(props: PlaybackStateProps): PlaybackState {
    return new PlaybackState(props);
  }

  getStatus(): PlaybackStatus {
    return this.props.status;
  }

  getCurrentTrackId(): TrackId | null {
    return this.props.currentTrackId;
  }

  getPosition(): Duration {
    return this.props.position;
  }

  getDuration(): Duration {
    return this.props.duration;
  }

  getProgress(): number {
    if (this.props.duration.getMilliseconds() === 0) return 0;
    return (this.props.position.getMilliseconds() / this.props.duration.getMilliseconds()) * 100;
  }

  getVolume(): number {
    return this.props.volume;
  }

  isMuted(): boolean {
    return this.props.isMuted;
  }

  getPlaybackRate(): number {
    return this.props.playbackRate;
  }

  getError(): string | null {
    return this.props.error;
  }

  getLastUpdated(): Date {
    return this.props.lastUpdated;
  }

  isPlaying(): boolean {
    return this.props.status === PlaybackStatus.PLAYING;
  }

  isPaused(): boolean {
    return this.props.status === PlaybackStatus.PAUSED;
  }

  isStopped(): boolean {
    return this.props.status === PlaybackStatus.STOPPED;
  }

  isBuffering(): boolean {
    return this.props.status === PlaybackStatus.BUFFERING;
  }

  hasError(): boolean {
    return this.props.status === PlaybackStatus.ERROR;
  }

  setStatus(status: PlaybackStatus): PlaybackState {
    return this.withModification({ status });
  }

  setTrack(trackId: TrackId | null, duration: Duration): PlaybackState {
    return this.withModification({
      currentTrackId: trackId,
      duration,
      position: Duration.fromMilliseconds(0),
      error: null,
    });
  }

  setPosition(position: Duration): PlaybackState {
    const clampedPosition = Duration.fromMilliseconds(
      Math.max(0, Math.min(position.getMilliseconds(), this.props.duration.getMilliseconds())),
    );
    return this.withModification({ position: clampedPosition });
  }

  setVolume(volume: number): PlaybackState {
    const clampedVolume = Math.max(0, Math.min(1, volume));
    return this.withModification({ volume: clampedVolume });
  }

  setMuted(muted: boolean): PlaybackState {
    return this.withModification({ isMuted: muted });
  }

  setPlaybackRate(rate: number): PlaybackState {
    const clampedRate = Math.max(0.5, Math.min(2, rate));
    return this.withModification({ playbackRate: clampedRate });
  }

  setError(error: string | null): PlaybackState {
    return this.withModification({
      error,
      status: error ? PlaybackStatus.ERROR : this.props.status,
    });
  }

  clearError(): PlaybackState {
    if (!this.props.error) return this;
    return this.withModification({ error: null });
  }

  togglePlayPause(): PlaybackState {
    if (this.props.status === PlaybackStatus.PLAYING) {
      return this.withModification({ status: PlaybackStatus.PAUSED });
    }
    if (this.props.status === PlaybackStatus.PAUSED || this.props.status === PlaybackStatus.STOPPED) {
      return this.withModification({ status: PlaybackStatus.PLAYING });
    }
    return this;
  }

  private withModification(changes: Partial<PlaybackStateProps>): PlaybackState {
    return new PlaybackState({
      ...this.props,
      ...changes,
      lastUpdated: new Date(),
    });
  }

  toDTO(): PlaybackStateProps {
    return { ...this.props };
  }

  equals(other: PlaybackState): boolean {
    return (
      this.props.status === other.props.status &&
      this.props.currentTrackId?.equals(other.props.currentTrackId ?? new (require('../value_objects/TrackId').TrackId)('')) &&
      this.props.position.equals(other.props.position) &&
      this.props.duration.equals(other.props.duration) &&
      this.props.volume === other.props.volume &&
      this.props.isMuted === other.props.isMuted &&
      this.props.playbackRate === other.props.playbackRate
    );
  }
}