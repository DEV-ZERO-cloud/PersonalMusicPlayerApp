import { BaseDomainEvent } from './DomainEvent';
import { TrackId } from '../value_objects/TrackId';
import { PlaybackStatus } from '../entities/PlaybackState';

export class PlaybackStarted extends BaseDomainEvent {
  constructor(
    public readonly trackId: TrackId,
    public readonly position: number,
  ) {
    super('playback.started', trackId.getValue());
  }
}

export class PlaybackPaused extends BaseDomainEvent {
  constructor(
    public readonly trackId: TrackId,
    public readonly position: number,
  ) {
    super('playback.paused', trackId.getValue());
  }
}

export class PlaybackResumed extends BaseDomainEvent {
  constructor(
    public readonly trackId: TrackId,
    public readonly position: number,
  ) {
    super('playback.resumed', trackId.getValue());
  }
}

export class PlaybackStopped extends BaseDomainEvent {
  constructor(
    public readonly trackId: TrackId | null,
    public readonly position: number,
  ) {
    super('playback.stopped', trackId?.getValue() ?? 'none');
  }
}

export class PlaybackPositionChanged extends BaseDomainEvent {
  constructor(
    public readonly trackId: TrackId,
    public readonly position: number,
    public readonly duration: number,
  ) {
    super('playback.position_changed', trackId.getValue());
  }
}

export class PlaybackVolumeChanged extends BaseDomainEvent {
  constructor(
    public readonly volume: number,
    public readonly isMuted: boolean,
  ) {
    super('playback.volume_changed', 'playback');
  }
}

export class PlaybackRateChanged extends BaseDomainEvent {
  constructor(
    public readonly rate: number,
  ) {
    super('playback.rate_changed', 'playback');
  }
}

export class PlaybackErrorOccurred extends BaseDomainEvent {
  constructor(
    public readonly trackId: TrackId | null,
    public readonly error: string,
  ) {
    super('playback.error', trackId?.getValue() ?? 'none');
  }
}

export class PlaybackStatusChanged extends BaseDomainEvent {
  constructor(
    public readonly trackId: TrackId | null,
    public readonly previousStatus: PlaybackStatus,
    public readonly newStatus: PlaybackStatus,
  ) {
    super('playback.status_changed', trackId?.getValue() ?? 'none');
  }
}

export type PlaybackEvent =
  | PlaybackStarted
  | PlaybackPaused
  | PlaybackResumed
  | PlaybackStopped
  | PlaybackPositionChanged
  | PlaybackVolumeChanged
  | PlaybackRateChanged
  | PlaybackErrorOccurred
  | PlaybackStatusChanged;