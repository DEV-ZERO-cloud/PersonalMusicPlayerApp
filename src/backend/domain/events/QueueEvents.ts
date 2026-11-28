import { BaseDomainEvent } from './DomainEvent';
import { QueueId } from '../value_objects/QueueId';
import { TrackId } from '../value_objects/TrackId';
import { RepeatMode } from '../entities/Queue';

export class QueueCreated extends BaseDomainEvent {
  constructor(queueId: QueueId) {
    super('queue.created', queueId.getValue());
  }
}

export class QueueCleared extends BaseDomainEvent {
  constructor(queueId: QueueId) {
    super('queue.cleared', queueId.getValue());
  }
}

export class TrackAddedToQueue extends BaseDomainEvent {
  constructor(
    public readonly queueId: QueueId,
    public readonly trackId: TrackId,
    public readonly index: number,
    public readonly source: 'user' | 'autoplay' | 'history',
  ) {
    super('queue.track_added', queueId.getValue());
  }
}

export class TrackRemovedFromQueue extends BaseDomainEvent {
  constructor(
    public readonly queueId: QueueId,
    public readonly trackId: TrackId,
    public readonly index: number,
  ) {
    super('queue.track_removed', queueId.getValue());
  }
}

export class QueueReordered extends BaseDomainEvent {
  constructor(
    public readonly queueId: QueueId,
    public readonly fromIndex: number,
    public readonly toIndex: number,
  ) {
    super('queue.reordered', queueId.getValue());
  }
}

export class QueueCurrentIndexChanged extends BaseDomainEvent {
  constructor(
    public readonly queueId: QueueId,
    public readonly previousIndex: number,
    public readonly currentIndex: number,
  ) {
    super('queue.current_index_changed', queueId.getValue());
  }
}

export class QueueShuffleToggled extends BaseDomainEvent {
  constructor(
    public readonly queueId: QueueId,
    public readonly enabled: boolean,
  ) {
    super('queue.shuffle_toggled', queueId.getValue());
  }
}

export class QueueRepeatModeChanged extends BaseDomainEvent {
  constructor(
    public readonly queueId: QueueId,
    public readonly mode: RepeatMode,
  ) {
    super('queue.repeat_mode_changed', queueId.getValue());
  }
}

export class QueueAutoplayToggled extends BaseDomainEvent {
  constructor(
    public readonly queueId: QueueId,
    public readonly enabled: boolean,
  ) {
    super('queue.autoplay_toggled', queueId.getValue());
  }
}

export type QueueEvent =
  | QueueCreated
  | QueueCleared
  | TrackAddedToQueue
  | TrackRemovedFromQueue
  | QueueReordered
  | QueueCurrentIndexChanged
  | QueueShuffleToggled
  | QueueRepeatModeChanged
  | QueueAutoplayToggled;