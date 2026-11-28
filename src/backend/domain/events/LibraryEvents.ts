import { BaseDomainEvent } from './DomainEvent';
import { PlaylistId } from '../value_objects/PlaylistId';
import { TrackId } from '../value_objects/TrackId';

export class LibraryScanStarted extends BaseDomainEvent {
  constructor(
    public readonly paths: string[],
  ) {
    super('library.scan_started', 'library');
  }
}

export class LibraryScanCompleted extends BaseDomainEvent {
  constructor(
    public readonly tracksAdded: number,
    public readonly artistsAdded: number,
    public readonly albumsAdded: number,
    public readonly duration: number,
  ) {
    super('library.scan_completed', 'library');
  }
}

export class LibraryScanFailed extends BaseDomainEvent {
  constructor(
    public readonly error: string,
  ) {
    super('library.scan_failed', 'library');
  }
}

export class PlaylistCreated extends BaseDomainEvent {
  constructor(
    public readonly playlistId: PlaylistId,
    public readonly name: string,
  ) {
    super('playlist.created', playlistId.getValue());
  }
}

export class PlaylistUpdated extends BaseDomainEvent {
  constructor(
    public readonly playlistId: PlaylistId,
    public readonly fields: string[],
  ) {
    super('playlist.updated', playlistId.getValue());
  }
}

export class PlaylistDeleted extends BaseDomainEvent {
  constructor(
    public readonly playlistId: PlaylistId,
  ) {
    super('playlist.deleted', playlistId.getValue());
  }
}

export class TrackAddedToPlaylist extends BaseDomainEvent {
  constructor(
    public readonly playlistId: PlaylistId,
    public readonly trackId: TrackId,
    public readonly index: number,
  ) {
    super('playlist.track_added', playlistId.getValue());
  }
}

export class TrackRemovedFromPlaylist extends BaseDomainEvent {
  constructor(
    public readonly playlistId: PlaylistId,
    public readonly trackId: TrackId,
  ) {
    super('playlist.track_removed', playlistId.getValue());
  }
}

export class PlaylistReordered extends BaseDomainEvent {
  constructor(
    public readonly playlistId: PlaylistId,
    public readonly fromIndex: number,
    public readonly toIndex: number,
  ) {
    super('playlist.reordered', playlistId.getValue());
  }
}

export type LibraryEvent =
  | LibraryScanStarted
  | LibraryScanCompleted
  | LibraryScanFailed
  | PlaylistCreated
  | PlaylistUpdated
  | PlaylistDeleted
  | TrackAddedToPlaylist
  | TrackRemovedFromPlaylist
  | PlaylistReordered;