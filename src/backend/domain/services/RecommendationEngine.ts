import { Track } from '../entities/Track';
import { Artist } from '../entities/Artist';
import { TrackId } from '../value_objects/TrackId';
import { ArtistId } from '../value_objects/ArtistId';
import { TrackRepository } from '../repositories/TrackRepository';
import { ArtistRepository } from '../repositories/ArtistRepository';

export interface RecommendationSeed {
  trackIds?: TrackId[];
  artistIds?: ArtistId[];
  genres?: string[];
}

export interface RecommendationOptions {
  limit: number;
  excludeTrackIds?: TrackId[];
  diversity?: number;
}

export class RecommendationEngine {
  private trackRepo: TrackRepository;
  private artistRepo: ArtistRepository;

  constructor(trackRepo: TrackRepository, artistRepo: ArtistRepository) {
    this.trackRepo = trackRepo;
    this.artistRepo = artistRepo;
  }

  async getRecommendations(seed: RecommendationSeed, options: RecommendationOptions): Promise<Track[]> {
    const candidates = await this.getCandidateTracks(seed, options);
    return this.rankAndSelect(candidates, seed, options);
  }

  async getSimilarTracks(trackId: TrackId, limit: number): Promise<Track[]> {
    const track = await this.trackRepo.findById(trackId);
    if (!track) return [];

    const seed: RecommendationSeed = {
      trackIds: [trackId],
      artistIds: track.getArtists(),
      genres: track.getGenre() ? [track.getGenre()] : [],
    };

    return this.getRecommendations(seed, { limit, excludeTrackIds: [trackId] });
  }

  async getArtistRadio(artistId: ArtistId, limit: number): Promise<Track[]> {
    const artist = await this.artistRepo.findById(artistId);
    if (!artist) return [];

    const seed: RecommendationSeed = {
      artistIds: [artistId],
      genres: artist.getGenres(),
    };

    return this.getRecommendations(seed, { limit });
  }

  async getGenreRadio(genre: string, limit: number): Promise<Track[]> {
    const seed: RecommendationSeed = {
      genres: [genre],
    };

    return this.getRecommendations(seed, { limit });
  }

  async getDiscoverWeekly(limit: number): Promise<Track[]> {
    const topArtists = await this.artistRepo.getTopArtists(20);
    const artistIds = topArtists.slice(0, 5).map((a) => a.getId());

    const seed: RecommendationSeed = {
      artistIds,
    };

    return this.getRecommendations(seed, { limit, diversity: 0.7 });
  }

  async getNewReleases(limit: number): Promise<Track[]> {
    const recentTracks = await this.trackRepo.findRecent(limit * 3);
    return recentTracks.slice(0, limit);
  }

  private async getCandidateTracks(seed: RecommendationSeed, options: RecommendationOptions): Promise<Track[]> {
    const candidates: Track[] = [];
    const seen = new Set<string>();

    const excludeIds = new Set((options.excludeTrackIds ?? []).map((id) => id.getValue()));

    if (seed.trackIds?.length) {
      for (const trackId of seed.trackIds) {
        const similar = await this.trackRepo.findByArtist(trackId.getValue() as any, { field: 'playCount', direction: 'desc' }, { offset: 0, limit: 20 });
        for (const track of similar.items) {
          if (!excludeIds.has(track.getId().getValue()) && !seen.has(track.getId().getValue())) {
            candidates.push(track);
            seen.add(track.getId().getValue());
          }
        }
      }
    }

    if (seed.artistIds?.length) {
      for (const artistId of seed.artistIds) {
        const tracks = await this.trackRepo.findByArtist(artistId, { field: 'playCount', direction: 'desc' }, { offset: 0, limit: 30 });
        for (const track of tracks.items) {
          if (!excludeIds.has(track.getId().getValue()) && !seen.has(track.getId().getValue())) {
            candidates.push(track);
            seen.add(track.getId().getValue());
          }
        }
      }
    }

    if (seed.genres?.length) {
      for (const genre of seed.genres) {
        const tracks = await this.trackRepo.findAll(
          { genre },
          { field: 'playCount', direction: 'desc' },
          { offset: 0, limit: 20 },
        );
        for (const track of tracks.items) {
          if (!excludeIds.has(track.getId().getValue()) && !seen.has(track.getId().getValue())) {
            candidates.push(track);
            seen.add(track.getId().getValue());
          }
        }
      }
    }

    if (candidates.length === 0) {
      const fallback = await this.trackRepo.findAll(undefined, { field: 'playCount', direction: 'desc' }, { offset: 0, limit: options.limit * 2 });
      for (const track of fallback.items) {
        if (!excludeIds.has(track.getId().getValue()) && !seen.has(track.getId().getValue())) {
          candidates.push(track);
          seen.add(track.getId().getValue());
        }
      }
    }

    return candidates;
  }

  private rankAndSelect(candidates: Track[], seed: RecommendationSeed, options: RecommendationOptions): Track[] {
    const scored = candidates.map((track) => ({
      track,
      score: this.calculateScore(track, seed),
    }));

    scored.sort((a, b) => b.score - a.score);

    if (options.diversity && options.diversity > 0) {
      return this.applyDiversity(scored.map((s) => s.track), options.limit, options.diversity);
    }

    return scored.slice(0, options.limit).map((s) => s.track);
  }

  private calculateScore(track: Track, seed: RecommendationSeed): number {
    let score = 0;

    if (seed.trackIds?.length) {
      for (const seedTrackId of seed.trackIds) {
        if (track.getArtists().some((a) => a.equals(seedTrackId))) {
          score += 10;
        }
        if (track.getAlbumId()?.equals(seedTrackId)) {
          score += 5;
        }
      }
    }

    if (seed.artistIds?.length) {
      for (const artistId of seed.artistIds) {
        if (track.getArtists().some((a) => a.equals(artistId))) {
          score += 8;
        }
      }
    }

    if (seed.genres?.length) {
      const trackGenre = track.getGenre();
      if (trackGenre && seed.genres.includes(trackGenre)) {
        score += 5;
      }
    }

    score += Math.min(track.getPlayCount() / 100, 10);

    const daysSinceAdded = (Date.now() - track.getDateAdded().getTime()) / (1000 * 60 * 60 * 24);
    score += Math.max(0, 10 - daysSinceAdded / 30);

    return score + Math.random() * 2;
  }

  private applyDiversity(tracks: Track[], limit: number, diversity: number): Track[] {
    const selected: Track[] = [];
    const remaining = [...tracks];

    while (selected.length < limit && remaining.length > 0) {
      let bestIndex = 0;
      let bestScore = -1;

      for (let i = 0; i < remaining.length; i++) {
        const track = remaining[i];
        let diversityScore = 0;

        for (const selectedTrack of selected) {
          const artistOverlap = track.getArtists().filter((a) =>
            selectedTrack.getArtists().some((sa) => sa.equals(a)),
          ).length;
          diversityScore += artistOverlap;
        }

        const score = (1 - diversity) * 10 - diversity * diversityScore;
        if (score > bestScore) {
          bestScore = score;
          bestIndex = i;
        }
      }

      selected.push(remaining.splice(bestIndex, 1)[0]);
    }

    return selected;
  }
}