import { PlaybackRepository } from '../../../domain/repositories/PlaybackRepository';
import { PlaybackState } from '../../../domain/entities/PlaybackState';
import { Duration } from '../../../domain/value_objects/Duration';
import { TrackId } from '../../../domain/value_objects/TrackId';
import { PlaybackStatus } from '../../../domain/entities/PlaybackState';
import { StoragePort } from '../../../application/ports/StoragePort';

interface PlaybackStateDTO {
  status: string;
  currentTrackId: string | null;
  positionMs: number;
  durationMs: number;
  volume: number;
  isMuted: boolean;
  playbackRate: number;
  error: string | null;
  lastUpdated: string;
}

const PLAYBACK_STATE_KEY = 'playback_state';

export class MMKVPlaybackRepository implements PlaybackRepository {
  constructor(private storage: StoragePort) {}

  async getState(): Promise<PlaybackState> {
    const dto = await this.storage.getObject<PlaybackStateDTO>(PLAYBACK_STATE_KEY);
    if (!dto) {
      return PlaybackState.create();
    }
    return this.toEntity(dto);
  }

  async saveState(state: PlaybackState): Promise<void> {
    await this.storage.setObject(PLAYBACK_STATE_KEY, this.toDTO(state));
  }

  async clearState(): Promise<void> {
    await this.storage.delete(PLAYBACK_STATE_KEY);
  }

  private toDTO(state: PlaybackState): PlaybackStateDTO {
    return {
      status: state.getStatus(),
      currentTrackId: state.getCurrentTrackId()?.getValue() ?? null,
      positionMs: state.getPosition().getMilliseconds(),
      durationMs: state.getDuration().getMilliseconds(),
      volume: state.getVolume(),
      isMuted: state.isMuted(),
      playbackRate: state.getPlaybackRate(),
      error: state.getError(),
      lastUpdated: state.getLastUpdated().toISOString(),
    };
  }

  private toEntity(dto: PlaybackStateDTO): PlaybackState {
    const { PlaybackState, PlaybackStatus, TrackId, Duration } = require('../../../domain');

    return PlaybackState.reconstruct({
      status: dto.status as PlaybackStatus,
      currentTrackId: dto.currentTrackId ? TrackId.create(dto.currentTrackId) : null,
      position: Duration.fromMilliseconds(dto.positionMs),
      duration: Duration.fromMilliseconds(dto.durationMs),
      volume: dto.volume,
      isMuted: dto.isMuted,
      playbackRate: dto.playbackRate,
      error: dto.error,
      lastUpdated: new Date(dto.lastUpdated),
    });
  }
}