import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { PlaylistRepository } from '../../../../domain/repositories/PlaylistRepository';
import { PlaylistId } from '../../../../domain/value_objects/PlaylistId';

export interface GetPlaylistByIdInput {
  playlistId: string;
}

export class GetPlaylistById {
  private playlistRepo = container.resolve<PlaylistRepository>(TOKENS.PlaylistRepository);

  async execute(input: GetPlaylistByIdInput): Promise<any> {
    const playlistId = { getValue: () => input.playlistId } as PlaylistId;
    return this.playlistRepo.findById(playlistId);
  }
}