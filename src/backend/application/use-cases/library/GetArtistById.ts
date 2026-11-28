import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { ArtistRepository } from '../../../../domain/repositories/ArtistRepository';
import { ArtistId } from '../../../../domain/value_objects/ArtistId';

export interface GetArtistByIdInput {
  artistId: string;
}

export class GetArtistById {
  private artistRepo = container.resolve<ArtistRepository>(TOKENS.ArtistRepository);

  async execute(input: GetArtistByIdInput): Promise<any> {
    const artistId = { getValue: () => input.artistId } as ArtistId;
    return this.artistRepo.findById(artistId);
  }
}