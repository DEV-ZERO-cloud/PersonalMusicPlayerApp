import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { ArtistRepository } from '../../../../domain/repositories/ArtistRepository';

export interface GetArtistsInput {
  filter?: any;
  sort?: any;
  pagination?: any;
}

export class GetArtists {
  private artistRepo = container.resolve<ArtistRepository>(TOKENS.ArtistRepository);

  async execute(input: GetArtistsInput = {}): Promise<any> {
    return this.artistRepo.findAll(input.filter, input.sort, input.pagination);
  }
}