import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { AlbumRepository } from '../../../../domain/repositories/AlbumRepository';
import { AlbumId } from '../../../../domain/value_objects/AlbumId';

export interface GetAlbumByIdInput {
  albumId: string;
}

export class GetAlbumById {
  private albumRepo = container.resolve<AlbumRepository>(TOKENS.AlbumRepository);

  async execute(input: GetAlbumByIdInput): Promise<any> {
    const albumId = { getValue: () => input.albumId } as AlbumId;
    return this.albumRepo.findById(albumId);
  }
}