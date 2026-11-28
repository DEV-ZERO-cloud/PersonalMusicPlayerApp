import { BaseDomainEvent } from './DomainEvent';
import { TrackId } from '../value_objects/TrackId';

export class TrackPlayed extends BaseDomainEvent {
  constructor(
    public readonly trackId: TrackId,
    public readonly position: number,
    public readonly source: 'user' | 'autoplay' | 'queue',
  ) {
    super('track.played', trackId.getValue());
  }
}

export class TrackAddedToLibrary extends BaseDomainEvent {
  constructor(
    public readonly trackId: TrackId,
    public readonly filePath: string,
  ) {
    super('track.added_to_library', trackId.getValue());
  }
}

export class TrackRemovedFromLibrary extends BaseDomainEvent {
  constructor(
    public readonly trackId: TrackId,
  ) {
    super('track.removed_from_library', trackId.getValue());
  }
}

export class TrackMetadataUpdated extends BaseDomainEvent {
  constructor(
    public readonly trackId: TrackId,
    public readonly fields: string[],
  ) {
    super('track.metadata_updated', trackId.getValue());
  }
}

export class TrackFavoriteToggled extends BaseDomainEvent {
  constructor(
    public readonly trackId: TrackId,
    public readonly isFavorite: boolean,
  ) {
    super('track.favorite_toggled', trackId.getValue());
  }
}

export type TrackEvent =
  | TrackPlayed
  | TrackAddedToLibrary
  | TrackRemovedFromLibrary
  | TrackMetadataUpdated
  | TrackFavoriteToggled;