import { ArtistId } from '../value_objects/ArtistId';
import { Artwork } from '../value_objects/Artwork';

export interface ArtistProps {
  id: ArtistId;
  name: string;
  sortName: string | null;
  artwork: Artwork | null;
  genres: string[];
  biography: string | null;
  trackCount: number;
  albumCount: number;
  dateAdded: Date;
  dateModified: Date;
  metadata: Record<string, unknown>;
}

export class Artist {
  private constructor(private readonly props: ArtistProps) {}

  static create(props: Omit<ArtistProps, 'id' | 'dateAdded' | 'dateModified' | 'trackCount' | 'albumCount'>): Artist {
    return new Artist({
      ...props,
      id: ArtistId.generate(),
      dateAdded: new Date(),
      dateModified: new Date(),
      trackCount: 0,
      albumCount: 0,
    });
  }

  static reconstruct(props: ArtistProps): Artist {
    return new Artist(props);
  }

  getId(): ArtistId {
    return this.props.id;
  }

  getName(): string {
    return this.props.name;
  }

  getSortName(): string | null {
    return this.props.sortName;
  }

  getArtwork(): Artwork | null {
    return this.props.artwork;
  }

  getGenres(): string[] {
    return [...this.props.genres];
  }

  getBiography(): string | null {
    return this.props.biography;
  }

  getTrackCount(): number {
    return this.props.trackCount;
  }

  getAlbumCount(): number {
    return this.props.albumCount;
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

  updateName(name: string): Artist {
    return this.withModification({ name, sortName: name.toLowerCase() });
  }

  updateSortName(sortName: string | null): Artist {
    return this.withModification({ sortName });
  }

  updateArtwork(artwork: Artwork | null): Artist {
    return this.withModification({ artwork });
  }

  updateGenres(genres: string[]): Artist {
    return this.withModification({ genres });
  }

  updateBiography(biography: string | null): Artist {
    return this.withModification({ biography });
  }

  incrementTrackCount(): Artist {
    return this.withModification({ trackCount: this.props.trackCount + 1 });
  }

  decrementTrackCount(): Artist {
    return this.withModification({ trackCount: Math.max(0, this.props.trackCount - 1) });
  }

  incrementAlbumCount(): Artist {
    return this.withModification({ albumCount: this.props.albumCount + 1 });
  }

  decrementAlbumCount(): Artist {
    return this.withModification({ albumCount: Math.max(0, this.props.albumCount - 1) });
  }

  updateMetadata(key: string, value: unknown): Artist {
    const metadata = { ...this.props.metadata, [key]: value };
    return this.withModification({ metadata });
  }

  private withModification(changes: Partial<ArtistProps>): Artist {
    return new Artist({
      ...this.props,
      ...changes,
      dateModified: new Date(),
    });
  }

  toDTO(): ArtistProps {
    return { ...this.props };
  }

  equals(other: Artist): boolean {
    return this.props.id.equals(other.props.id);
  }
}