import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { PlaylistRepository } from '../../../../domain/repositories/PlaylistRepository';

export interface GetPlaylistsInput {
  filter?: any;
  sort?: any;
  pagination?: any;
}

export class GetPlaylists {
  private playlistRepo = container.resolve<PlaylistRepository>(TOKENS.PlaylistRepository);

  async execute(input: GetPlaylistsInput = {}): Promise<any> {
    return this.playlistRepo.findAll(input.filter, input.sort, input.pagination);
  }
}