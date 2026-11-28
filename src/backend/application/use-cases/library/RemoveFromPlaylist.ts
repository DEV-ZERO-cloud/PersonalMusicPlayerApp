import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { PlaylistRepository } from '../../../../domain/repositories/PlaylistRepository';
import { TrackRepository } from '../../../../domain/repositories/TrackRepository';
import { PlaylistId } from '../../../../domain/value_objects/PlaylistId';
import { TrackId } from '../../../../domain/value_objects/TrackId';
import { Duration } from '../../../../domain/value_objects/Duration';

export interface RemoveFromPlaylistInput {
  playlistId: string;
  trackId: string;
}

export class RemoveFromPlaylist {
  private playlistRepo = container.resolve<PlaylistRepository>(TOKENS.PlaylistRepository);
  private trackRepo = container.resolve<TrackRepository>(TOKENS.TrackRepository);

  async execute(input: RemoveFromPlaylistInput): Promise<void> {
    const playlistId = { getValue: () => input.playlistId } as PlaylistId;
    const trackId = { getValue: () => input.trackId } as TrackId;

    const playlist = await this.playlistRepo.findById(playlistId);
    if (!playlist) throw new Error('Playlist not found');

    const track = await this.trackRepo.findById(trackId);
    if (!track) throw new Error('Track not found');

    const updated = playlist.removeTrack(trackId, track.getDuration());
    await this.playlistRepo.save(updated);
  }
}