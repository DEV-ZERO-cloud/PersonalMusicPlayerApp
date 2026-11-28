import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { RecommendationEngine } from '../../../../domain/services/RecommendationEngine';
import { TrackId } from '../../../../domain/value_objects/TrackId';
import { ArtistId } from '../../../../domain/value_objects/ArtistId';

export interface GetRecommendationsInput {
  trackIds?: string[];
  artistIds?: string[];
  genres?: string[];
  limit?: number;
  excludeTrackIds?: string[];
  diversity?: number;
}

export class GetRecommendations {
  private recommendationEngine = container.resolve<RecommendationEngine>(TOKENS.RecommendationEngine);

  async execute(input: GetRecommendationsInput): Promise<any> {
    const seed = {
      trackIds: input.trackIds?.map((id) => ({ getValue: () => id } as TrackId)),
      artistIds: input.artistIds?.map((id) => ({ getValue: () => id } as ArtistId)),
      genres: input.genres,
    };

    return this.recommendationEngine.getRecommendations(seed, {
      limit: input.limit ?? 20,
      excludeTrackIds: input.excludeTrackIds?.map((id) => ({ getValue: () => id } as TrackId)),
      diversity: input.diversity,
    });
  }
}