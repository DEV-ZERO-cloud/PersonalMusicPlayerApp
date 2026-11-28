import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { TrackRepository } from '../../../../domain/repositories/TrackRepository';

export interface GetTracksInput {
  filter?: any;
  sort?: any;
  pagination?: any;
}

export class GetTracks {
  private trackRepo = container.resolve<TrackRepository>(TOKENS.TrackRepository);

  async execute(input: GetTracksInput = {}): Promise<any> {
    return this.trackRepo.findAll(input.filter, input.sort, input.pagination);
  }
}