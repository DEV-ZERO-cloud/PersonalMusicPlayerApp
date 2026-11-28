import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { TrackRepository } from '../../../../domain/repositories/TrackRepository';
import { AudioPlayerPort } from '../../../ports/AudioPlayerPort';
import { PlaybackEngine } from '../../../../domain/services/PlaybackEngine';
import { QueueManager } from '../../../../domain/services/QueueManager';
import { Track } from '../../../../domain/entities/Track';
import { TrackId } from '../../../../domain/value_objects/TrackId';
import { eventBus } from '../../../../events/EventBus';

export interface PlayTrackInput {
  trackId: string;
  context?: 'queue' | 'playlist' | 'album' | 'artist';
  contextId?: string;
}

export class PlayTrack {
  private trackRepo = container.resolve<TrackRepository>(TOKENS.TrackRepository);
  private audioPlayer = container.resolve<AudioPlayerPort>(TOKENS.AudioPlayerPort);
  private playbackEngine = container.resolve<PlaybackEngine>(TOKENS.PlaybackEngine);
  private queueManager = container.resolve<QueueManager>(TOKENS.QueueManager);

  async execute(input: PlayTrackInput): Promise<void> {
    const trackId = { getValue: () => input.trackId } as TrackId;
    const track = await this.trackRepo.findById(trackId);
    if (!track) throw new Error('Track not found');

    if (input.context && input.contextId) {
      await this.buildQueue(input.context, input.contextId, track);
    }

    await this.playbackEngine.play(track, this.audioPlayer);

    eventBus.publish('playback:started', { track, timestamp: Date.now() });
  }

  private async buildQueue(context: string, contextId: string, currentTrack: Track): Promise<void> {
    switch (context) {
      case 'playlist':
        break;
      case 'album':
        break;
      case 'artist':
        break;
      case 'queue':
      default:
        break;
    }
  }
}