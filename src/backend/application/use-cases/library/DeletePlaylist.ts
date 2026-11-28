import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { PlaylistRepository } from '../../../../domain/repositories/PlaylistRepository';
import { PlaylistId } from '../../../../domain/value_objects/PlaylistId';

export interface DeletePlaylistInput {
  playlistId: string;
}

export class DeletePlaylist {
  private playlistRepo = container.resolve<PlaylistRepository>(TOKENS.PlaylistRepository);

  async execute(input: DeletePlaylistInput): Promise<void> {
    const playlistId = { getValue: () => input.playlistId } as PlaylistId;
    await this.playlistRepo.delete(playlistId);
  }
}