import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { PlaylistRepository } from '../../../../domain/repositories/PlaylistRepository';
import { PlaylistId } from '../../../../domain/value_objects/PlaylistId';

export interface ReorderPlaylistInput {
  playlistId: string;
  fromIndex: number;
  toIndex: number;
}

export class ReorderPlaylist {
  private playlistRepo = container.resolve<PlaylistRepository>(TOKENS.PlaylistRepository);

  async execute(input: ReorderPlaylistInput): Promise<void> {
    const playlistId = { getValue: () => input.playlistId } as PlaylistId;
    const playlist = await this.playlistRepo.findById(playlistId);
    if (!playlist) throw new Error('Playlist not found');

    const updated = playlist.moveTrack(input.fromIndex, input.toIndex);
    await this.playlistRepo.save(updated);
  }
}