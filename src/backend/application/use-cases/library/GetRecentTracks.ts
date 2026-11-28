import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { TrackRepository } from '../../../../domain/repositories/TrackRepository';

export interface GetRecentTracksInput {
  limit?: number;
}

export class GetRecentTracks {
  private trackRepo = container.resolve<TrackRepository>(TOKENS.TrackRepository);

  async execute(input: GetRecentTracksInput = {}): Promise<any> {
    return this.trackRepo.findRecent(input.limit ?? 20);
  }
}