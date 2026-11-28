import { TrackId } from '../value_objects/TrackId';
import { Duration } from '../value_objects/Duration';
import { AudioQuality } from '../value_objects/AudioQuality';
import { Artwork } from '../value_objects/Artwork';
import { ArtistId } from '../value_objects/ArtistId';
import { AlbumId } from '../value_objects/AlbumId';

export enum TrackSource {
  LOCAL = 'local',
  STREAMING = 'streaming',
  CLOUD = 'cloud',
}

export interface TrackProps {
  id: TrackId;
  title: string;
  artists: ArtistId[];
  albumId: AlbumId | null;
  duration: Duration;
  trackNumber: number | null;
  discNumber: number | null;
  genre: string | null;
  year: number | null;
  artwork: Artwork | null;
  audioQuality: AudioQuality;
  filePath: string | null;
  streamUrl: string | null;
  source: TrackSource;
  isFavorite: boolean;
  playCount: number;
  lastPlayedAt: Date | null;
  dateAdded: Date;
  dateModified: Date;
  metadata: Record<string, unknown>;
}

export class Track {
  private constructor(private readonly props: TrackProps) {}

  static create(props: Omit<TrackProps, 'id' | 'dateAdded' | 'dateModified' | 'playCount' | 'lastPlayedAt'>): Track {
    return new Track({
      ...props,
      id: TrackId.generate(),
      dateAdded: new Date(),
      dateModified: new Date(),
      playCount: 0,
      lastPlayedAt: null,
    });
  }

  static reconstruct(props: TrackProps): Track {
    return new Track(props);
  }

  getId(): TrackId {
    return this.props.id;
  }

  getTitle(): string {
    return this.props.title;
  }

  getArtists(): ArtistId[] {
    return [...this.props.artists];
  }

  getAlbumId(): AlbumId | null {
    return this.props.albumId;
  }

  getDuration(): Duration {
    return this.props.duration;
  }

  getTrackNumber(): number | null {
    return this.props.trackNumber;
  }

  getDiscNumber(): number | null {
    return this.props.discNumber;
  }

  getGenre(): string | null {
    return this.props.genre;
  }

  getYear(): number | null {
    return this.props.year;
  }

  getArtwork(): Artwork | null {
    return this.props.artwork;
  }

  getAudioQuality(): AudioQuality {
    return this.props.audioQuality;
  }

  getFilePath(): string | null {
    return this.props.filePath;
  }

  getStreamUrl(): string | null {
    return this.props.streamUrl;
  }

  getSource(): TrackSource {
    return this.props.source;
  }

  isFavorite(): boolean {
    return this.props.isFavorite;
  }

  getPlayCount(): number {
    return this.props.playCount;
  }

  getLastPlayedAt(): Date | null {
    return this.props.lastPlayedAt;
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

  updateTitle(title: string): Track {
    return this.withModification({ title });
  }

  updateArtists(artists: ArtistId[]): Track {
    return this.withModification({ artists });
  }

  updateAlbumId(albumId: AlbumId | null): Track {
    return this.withModification({ albumId });
  }

  updateTrackNumber(trackNumber: number | null): Track {
    return this.withModification({ trackNumber });
  }

  updateDiscNumber(discNumber: number | null): Track {
    return this.withModification({ discNumber });
  }

  updateGenre(genre: string | null): Track {
    return this.withModification({ genre });
  }

  updateYear(year: number | null): Track {
    return this.withModification({ year });
  }

  updateArtwork(artwork: Artwork | null): Track {
    return this.withModification({ artwork });
  }

  updateAudioQuality(audioQuality: AudioQuality): Track {
    return this.withModification({ audioQuality });
  }

  updateFilePath(filePath: string | null): Track {
    return this.withModification({ filePath });
  }

  updateStreamUrl(streamUrl: string | null): Track {
    return this.withModification({ streamUrl });
  }

  toggleFavorite(): Track {
    return this.withModification({ isFavorite: !this.props.isFavorite });
  }

  setFavorite(value: boolean): Track {
    return this.withModification({ isFavorite: value });
  }

  incrementPlayCount(): Track {
    return this.withModification({
      playCount: this.props.playCount + 1,
      lastPlayedAt: new Date(),
    });
  }

  updateMetadata(key: string, value: unknown): Track {
    const metadata = { ...this.props.metadata, [key]: value };
    return this.withModification({ metadata });
  }

  private withModification(changes: Partial<TrackProps>): Track {
    return new Track({
      ...this.props,
      ...changes,
      dateModified: new Date(),
    });
  }

  toDTO(): TrackProps {
    return { ...this.props };
  }

  equals(other: Track): boolean {
    return this.props.id.equals(other.props.id);
  }
}