import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { TrackRepository } from '../../../../domain/repositories/TrackRepository';
import { TrackId } from '../../../../domain/value_objects/TrackId';

export interface GetTrackByIdInput {
  trackId: string;
}

export class GetTrackById {
  private trackRepo = container.resolve<TrackRepository>(TOKENS.TrackRepository);

  async execute(input: GetTrackByIdInput): Promise<any> {
    const trackId = { getValue: () => input.trackId } as TrackId;
    return this.trackRepo.findById(trackId);
  }
}