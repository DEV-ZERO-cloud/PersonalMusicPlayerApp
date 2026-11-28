import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { TrackRepository } from '../../../../domain/repositories/TrackRepository';

export interface GetFavoritesInput {
  pagination?: any;
}

export class GetFavorites {
  private trackRepo = container.resolve<TrackRepository>(TOKENS.TrackRepository);

  async execute(input: GetFavoritesInput = {}): Promise<any> {
    return this.trackRepo.findFavorites(input.pagination);
  }
}