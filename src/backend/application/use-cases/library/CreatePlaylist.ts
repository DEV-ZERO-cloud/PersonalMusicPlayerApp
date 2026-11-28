import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { PlaylistRepository } from '../../../../domain/repositories/PlaylistRepository';
import { Playlist } from '../../../../domain/entities/Playlist';

export interface CreatePlaylistInput {
  name: string;
  description?: string;
  type?: 'user' | 'smart' | 'system';
  ownerId?: string;
}

export class CreatePlaylist {
  private playlistRepo = container.resolve<PlaylistRepository>(TOKENS.PlaylistRepository);

  async execute(input: CreatePlaylistInput): Promise<any> {
    const playlist = Playlist.create({
      name: input.name,
      description: input.description ?? null,
      type: input.type ?? 'user',
      ownerId: input.ownerId ?? null,
      artwork: null,
      isPublic: false,
      isCollaborative: false,
    });
    await this.playlistRepo.save(playlist);
    return playlist;
  }
}