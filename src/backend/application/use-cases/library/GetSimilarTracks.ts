import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { RecommendationEngine } from '../../../../domain/services/RecommendationEngine';
import { TrackId } from '../../../../domain/value_objects/TrackId';

export interface GetSimilarTracksInput {
  trackId: string;
  limit?: number;
}

export class GetSimilarTracks {
  private recommendationEngine = container.resolve<RecommendationEngine>(TOKENS.RecommendationEngine);

  async execute(input: GetSimilarTracksInput): Promise<any> {
    const trackId = { getValue: () => input.trackId } as TrackId;
    return this.recommendationEngine.getSimilarTracks(trackId, input.limit ?? 20);
  }
}