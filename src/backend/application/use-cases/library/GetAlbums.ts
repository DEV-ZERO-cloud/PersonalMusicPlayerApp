import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { AlbumRepository } from '../../../../domain/repositories/AlbumRepository';

export interface GetAlbumsInput {
  filter?: any;
  sort?: any;
  pagination?: any;
}

export class GetAlbums {
  private albumRepo = container.resolve<AlbumRepository>(TOKENS.AlbumRepository);

  async execute(input: GetAlbumsInput = {}): Promise<any> {
    return this.albumRepo.findAll(input.filter, input.sort, input.pagination);
  }
}