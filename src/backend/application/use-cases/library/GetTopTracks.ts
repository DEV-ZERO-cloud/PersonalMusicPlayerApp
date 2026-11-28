import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { TrackRepository } from '../../../../domain/repositories/TrackRepository';

export interface GetTopTracksInput {
  limit?: number;
}

export class GetTopTracks {
  private trackRepo = container.resolve<TrackRepository>(TOKENS.TrackRepository);

  async execute(input: GetTopTracksInput = {}): Promise<any> {
    return this.trackRepo.findMostPlayed(input.limit ?? 20);
  }
}