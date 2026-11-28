import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { PlaylistRepository } from '../../../../domain/repositories/PlaylistRepository';
import { PlaylistId } from '../../../../domain/value_objects/PlaylistId';

export interface UpdatePlaylistInput {
  playlistId: string;
  name?: string;
  description?: string;
  artwork?: any;
  isPublic?: boolean;
  isCollaborative?: boolean;
}

export class UpdatePlaylist {
  private playlistRepo = container.resolve<PlaylistRepository>(TOKENS.PlaylistRepository);

  async execute(input: UpdatePlaylistInput): Promise<void> {
    const playlistId = { getValue: () => input.playlistId } as PlaylistId;
    const playlist = await this.playlistRepo.findById(playlistId);
    if (!playlist) throw new Error('Playlist not found');

    let updated = playlist;
    if (input.name !== undefined) updated = updated.updateName(input.name);
    if (input.description !== undefined) updated = updated.updateDescription(input.description);
    if (input.artwork !== undefined) updated = updated.updateArtwork(input.artwork);
    if (input.isPublic !== undefined) updated = updated.setPublic(input.isPublic);
    if (input.isCollaborative !== undefined) updated = updated.setCollaborative(input.isCollaborative);

    await this.playlistRepo.save(updated);
  }
}