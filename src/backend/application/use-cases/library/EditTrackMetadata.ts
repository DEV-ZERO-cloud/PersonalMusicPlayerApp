import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { TrackRepository } from '../../../../domain/repositories/TrackRepository';
import { TrackId } from '../../../../domain/value_objects/TrackId';
import { ArtistId } from '../../../../domain/value_objects/ArtistId';
import { AlbumId } from '../../../../domain/value_objects/AlbumId';
import { Artwork } from '../../../../domain/value_objects/Artwork';

export interface EditTrackMetadataInput {
  trackId: string;
  title?: string;
  artists?: string[];
  albumId?: string;
  trackNumber?: number;
  discNumber?: number;
  genre?: string;
  year?: number;
  artwork?: any;
}

export class EditTrackMetadata {
  private trackRepo = container.resolve<TrackRepository>(TOKENS.TrackRepository);
  private artistRepo = container.resolve<any>(TOKENS.ArtistRepository);
  private albumRepo = container.resolve<any>(TOKENS.AlbumRepository);

  async execute(input: EditTrackMetadataInput): Promise<void> {
    const trackId = { getValue: () => input.trackId } as TrackId;
    const track = await this.trackRepo.findById(trackId);
    if (!track) throw new Error('Track not found');

    let updated = track;

    if (input.title !== undefined) updated = updated.updateTitle(input.title);
    if (input.artists !== undefined) {
      const artistIds = input.artists.map((id) => ({ getValue: () => id } as ArtistId));
      updated = updated.updateArtists(artistIds);
    }
    if (input.albumId !== undefined) {
      const albumId = input.albumId ? { getValue: () => input.albumId } as AlbumId : null;
      updated = updated.updateAlbumId(albumId);
    }
    if (input.trackNumber !== undefined) updated = updated.updateTrackNumber(input.trackNumber);
    if (input.discNumber !== undefined) updated = updated.updateDiscNumber(input.discNumber);
    if (input.genre !== undefined) updated = updated.updateGenre(input.genre);
    if (input.year !== undefined) updated = updated.updateYear(input.year);
    if (input.artwork !== undefined) updated = updated.updateArtwork(input.artwork);

    await this.trackRepo.save(updated);
  }
}