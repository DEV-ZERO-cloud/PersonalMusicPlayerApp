import { PlaylistId } from '../value_objects/PlaylistId';
import { Artwork } from '../value_objects/Artwork';
import { Duration } from '../value_objects/Duration';

export enum PlaylistType {
  USER = 'user',
  SMART = 'smart',
  SYSTEM = 'system',
}

export interface PlaylistProps {
  id: PlaylistId;
  name: string;
  description: string | null;
  type: PlaylistType;
  ownerId: string | null;
  artwork: Artwork | null;
  trackIds: string[];
  totalDuration: Duration;
  isPublic: boolean;
  isCollaborative: boolean;
  sortOrder: number;
  dateAdded: Date;
  dateModified: Date;
  metadata: Record<string, unknown>;
}

export class Playlist {
  private constructor(private readonly props: PlaylistProps) {}

  static create(props: Omit<PlaylistProps, 'id' | 'dateAdded' | 'dateModified' | 'totalDuration' | 'trackIds' | 'sortOrder'>): Playlist {
    return new Playlist({
      ...props,
      id: PlaylistId.generate(),
      dateAdded: new Date(),
      dateModified: new Date(),
      totalDuration: Duration.fromMilliseconds(0),
      trackIds: [],
      sortOrder: 0,
    });
  }

  static reconstruct(props: PlaylistProps): Playlist {
    return new Playlist(props);
  }

  getId(): PlaylistId {
    return this.props.id;
  }

  getName(): string {
    return this.props.name;
  }

  getDescription(): string | null {
    return this.props.description;
  }

  getType(): PlaylistType {
    return this.props.type;
  }

  getOwnerId(): string | null {
    return this.props.ownerId;
  }

  getArtwork(): Artwork | null {
    return this.props.artwork;
  }

  getTrackIds(): string[] {
    return [...this.props.trackIds];
  }

  getTotalDuration(): Duration {
    return this.props.totalDuration;
  }

  getTrackCount(): number {
    return this.props.trackIds.length;
  }

  isPublic(): boolean {
    return this.props.isPublic;
  }

  isCollaborative(): boolean {
    return this.props.isCollaborative;
  }

  getSortOrder(): number {
    return this.props.sortOrder;
  }

  getDateAdded(): Date {
    return this.props.dateAdded;
  }

  getDateModified(): Date {
    return this.props.dateModified;
  }

  getMetadata(): Record<string, unknown> {
    return { ...this.props.metadata };
  }

  updateName(name: string): Playlist {
    return this.withModification({ name });
  }

  updateDescription(description: string | null): Playlist {
    return this.withModification({ description });
  }

  updateArtwork(artwork: Artwork | null): Playlist {
    return this.withModification({ artwork });
  }

  setPublic(value: boolean): Playlist {
    return this.withModification({ isPublic: value });
  }

  setCollaborative(value: boolean): Playlist {
    return this.withModification({ isCollaborative: value });
  }

  updateSortOrder(sortOrder: number): Playlist {
    return this.withModification({ sortOrder });
  }

  addTrack(trackId: string, duration: Duration): Playlist {
    if (this.props.trackIds.includes(trackId)) return this;
    const trackIds = [...this.props.trackIds, trackId];
    const totalDuration = this.props.totalDuration.add(duration);
    return this.withModification({ trackIds, totalDuration });
  }

  removeTrack(trackId: string, duration: Duration): Playlist {
    const trackIds = this.props.trackIds.filter((id) => id !== trackId);
    if (trackIds.length === this.props.trackIds.length) return this;
    const totalDuration = this.props.totalDuration.subtract(duration);
    return this.withModification({ trackIds, totalDuration });
  }

  reorderTracks(trackIds: string[]): Playlist {
    return this.withModification({ trackIds });
  }

  moveTrack(fromIndex: number, toIndex: number): Playlist {
    const trackIds = [...this.props.trackIds];
    const [removed] = trackIds.splice(fromIndex, 1);
    trackIds.splice(toIndex, 0, removed);
    return this.withModification({ trackIds });
  }

  updateMetadata(key: string, value: unknown): Playlist {
    const metadata = { ...this.props.metadata, [key]: value };
    return this.withModification({ metadata });
  }

  private withModification(changes: Partial<PlaylistProps>): Playlist {
    return new Playlist({
      ...this.props,
      ...changes,
      dateModified: new Date(),
    });
  }

  toDTO(): PlaylistProps {
    return { ...this.props };
  }

  equals(other: Playlist): boolean {
    return this.props.id.equals(other.props.id);
  }
}