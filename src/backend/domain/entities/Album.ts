import { AlbumId } from '../value_objects/AlbumId';
import { ArtistId } from '../value_objects/ArtistId';
import { Artwork } from '../value_objects/Artwork';
import { Duration } from '../value_objects/Duration';

export interface AlbumProps {
  id: AlbumId;
  title: string;
  artistId: ArtistId;
  artistName: string;
  releaseDate: Date | null;
  totalTracks: number;
  totalDuration: Duration;
  artwork: Artwork | null;
  genres: string[];
  label: string | null;
  copyright: string | null;
  isCompilation: boolean;
  trackIds: string[];
  dateAdded: Date;
  dateModified: Date;
  metadata: Record<string, unknown>;
}

export class Album {
  private constructor(private readonly props: AlbumProps) {}

  static create(props: Omit<AlbumProps, 'id' | 'dateAdded' | 'dateModified' | 'totalTracks' | 'totalDuration' | 'trackIds'>): Album {
    return new Album({
      ...props,
      id: AlbumId.generate(),
      dateAdded: new Date(),
      dateModified: new Date(),
      totalTracks: 0,
      totalDuration: Duration.fromMilliseconds(0),
      trackIds: [],
    });
  }

  static reconstruct(props: AlbumProps): Album {
    return new Album(props);
  }

  getId(): AlbumId {
    return this.props.id;
  }

  getTitle(): string {
    return this.props.title;
  }

  getArtistId(): ArtistId {
    return this.props.artistId;
  }

  getArtistName(): string {
    return this.props.artistName;
  }

  getReleaseDate(): Date | null {
    return this.props.releaseDate;
  }

  getTotalTracks(): number {
    return this.props.totalTracks;
  }

  getTotalDuration(): Duration {
    return this.props.totalDuration;
  }

  getArtwork(): Artwork | null {
    return this.props.artwork;
  }

  getGenres(): string[] {
    return [...this.props.genres];
  }

  getLabel(): string | null {
    return this.props.label;
  }

  getCopyright(): string | null {
    return this.props.copyright;
  }

  isCompilation(): boolean {
    return this.props.isCompilation;
  }

  getTrackIds(): string[] {
    return [...this.props.trackIds];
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

  updateTitle(title: string): Album {
    return this.withModification({ title });
  }

  updateArtist(artistId: ArtistId, artistName: string): Album {
    return this.withModification({ artistId, artistName });
  }

  updateReleaseDate(releaseDate: Date | null): Album {
    return this.withModification({ releaseDate });
  }

  updateArtwork(artwork: Artwork | null): Album {
    return this.withModification({ artwork });
  }

  updateGenres(genres: string[]): Album {
    return this.withModification({ genres });
  }

  updateLabel(label: string | null): Album {
    return this.withModification({ label });
  }

  updateCopyright(copyright: string | null): Album {
    return this.withModification({ copyright });
  }

  setCompilation(value: boolean): Album {
    return this.withModification({ isCompilation: value });
  }

  addTrack(trackId: string, duration: Duration): Album {
    const trackIds = [...this.props.trackIds, trackId];
    const totalDuration = this.props.totalDuration.add(duration);
    return this.withModification({ trackIds, totalTracks: trackIds.length, totalDuration });
  }

  removeTrack(trackId: string, duration: Duration): Album {
    const trackIds = this.props.trackIds.filter((id) => id !== trackId);
    const totalDuration = this.props.totalDuration.subtract(duration);
    return this.withModification({ trackIds, totalTracks: trackIds.length, totalDuration });
  }

  reorderTracks(trackIds: string[]): Album {
    return this.withModification({ trackIds });
  }

  updateMetadata(key: string, value: unknown): Album {
    const metadata = { ...this.props.metadata, [key]: value };
    return this.withModification({ metadata });
  }

  private withModification(changes: Partial<AlbumProps>): Album {
    return new Album({
      ...this.props,
      ...changes,
      dateModified: new Date(),
    });
  }

  toDTO(): AlbumProps {
    return { ...this.props };
  }

  equals(other: Album): boolean {
    return this.props.id.equals(other.props.id);
  }
}