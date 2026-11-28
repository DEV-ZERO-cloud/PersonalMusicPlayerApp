import { Queue } from '../entities/Queue';
import { PlaybackState, PlaybackStatus } from '../entities/PlaybackState';
import { Track } from '../entities/Track';
import { Duration } from '../value_objects/Duration';
import { AudioPlayerPort } from '../../application/ports/AudioPlayerPort';
import { QueueRepository } from '../repositories/QueueRepository';
import { PlaybackRepository } from '../repositories/PlaybackRepository';
import { eventBus } from '../../events/EventBus';
import {
  PlaybackStarted,
  PlaybackPaused,
  PlaybackResumed,
  PlaybackStopped,
  PlaybackPositionChanged,
  PlaybackVolumeChanged,
  PlaybackRateChanged,
  PlaybackErrorOccurred,
  PlaybackStatusChanged,
} from '../events/PlaybackEvents';

export interface PlaybackEngineConfig {
  crossfadeDuration: number;
  gaplessPlayback: boolean;
  normalizeVolume: boolean;
}

export class PlaybackEngine {
  private config: PlaybackEngineConfig;
  private queueRepo: QueueRepository;
  private playbackRepo: PlaybackRepository;
  private audioPlayer: AudioPlayerPort | null = null;
  private positionUpdateInterval: ReturnType<typeof setInterval> | null = null;
  private currentTrackDuration: Duration = Duration.fromMilliseconds(0);

  constructor(
    queueRepo: QueueRepository,
    playbackRepo: PlaybackRepository,
    config: PlaybackEngineConfig,
  ) {
    this.queueRepo = queueRepo;
    this.playbackRepo = playbackRepo;
    this.config = config;
  }

  setAudioPlayer(audioPlayer: AudioPlayerPort): void {
    this.audioPlayer = audioPlayer;
    this.setupAudioPlayerListeners();
  }

  private setupAudioPlayerListeners(): void {
    if (!this.audioPlayer) return;

    this.audioPlayer.onPlaybackStatusChange((status) => {
      this.handlePlaybackStatusChange(status);
    });

    this.audioPlayer.onPlaybackPositionChange((position) => {
      this.handlePositionChange(position);
    });

    this.audioPlayer.onPlaybackError((error) => {
      this.handlePlaybackError(error);
    });

    this.audioPlayer.onPlaybackComplete(() => {
      this.handlePlaybackComplete();
    });
  }

  async play(track: Track, audioPlayer: AudioPlayerPort): Promise<void> {
    this.audioPlayer = audioPlayer;
    this.setupAudioPlayerListeners();

    const queue = await this.queueRepo.findCurrent();
    if (!queue) {
      throw new Error('No active queue');
    }

    const currentItem = queue.getCurrentItem();
    const trackId = currentItem?.trackId ?? track.getId();

    await this.audioPlayer.load(track.getFilePath() ?? track.getStreamUrl() ?? '');
    await this.audioPlayer.play();

    const playbackState = PlaybackState.create()
      .setStatus(PlaybackStatus.PLAYING)
      .setTrack(trackId, track.getDuration());

    await this.playbackRepo.saveState(playbackState);
    this.currentTrackDuration = track.getDuration();

    this.startPositionUpdates();

    eventBus.publish(
      new PlaybackStarted(trackId, 0),
    );
  }

  async pause(): Promise<void> {
    if (!this.audioPlayer) return;

    const state = await this.playbackRepo.getState();
    if (state.isPlaying()) {
      await this.audioPlayer.pause();

      const newState = state.setStatus(PlaybackStatus.PAUSED);
      await this.playbackRepo.saveState(newState);

      eventBus.publish(
        new PlaybackPaused(state.getCurrentTrackId()!, state.getPosition().getMilliseconds()),
      );
    }
  }

  async resume(): Promise<void> {
    if (!this.audioPlayer) return;

    const state = await this.playbackRepo.getState();
    if (state.isPaused()) {
      await this.audioPlayer.play();

      const newState = state.setStatus(PlaybackStatus.PLAYING);
      await this.playbackRepo.saveState(newState);

      eventBus.publish(
        new PlaybackResumed(state.getCurrentTrackId()!, state.getPosition().getMilliseconds()),
      );
    }
  }

  async stop(): Promise<void> {
    if (!this.audioPlayer) return;

    const state = await this.playbackRepo.getState();
    await this.audioPlayer.stop();
    this.stopPositionUpdates();

    const newState = state.setStatus(PlaybackStatus.STOPPED).setTrack(null, Duration.fromMilliseconds(0));
    await this.playbackRepo.saveState(newState);

    eventBus.publish(
      new PlaybackStopped(state.getCurrentTrackId(), state.getPosition().getMilliseconds()),
    );
  }

  async seek(position: Duration): Promise<void> {
    if (!this.audioPlayer) return;

    const state = await this.playbackRepo.getState();
    await this.audioPlayer.seek(position.getMilliseconds());

    const newState = state.setPosition(position);
    await this.playbackRepo.saveState(newState);
  }

  async setVolume(volume: number): Promise<void> {
    if (!this.audioPlayer) return;

    const state = await this.playbackRepo.getState();
    await this.audioPlayer.setVolume(volume);

    const newState = state.setVolume(volume);
    await this.playbackRepo.saveState(newState);

    eventBus.publish(new PlaybackVolumeChanged(volume, newState.isMuted()));
  }

  async setMuted(muted: boolean): Promise<void> {
    if (!this.audioPlayer) return;

    const state = await this.playbackRepo.getState();
    await this.audioPlayer.setMuted(muted);

    const newState = state.setMuted(muted);
    await this.playbackRepo.saveState(newState);

    eventBus.publish(new PlaybackVolumeChanged(newState.getVolume(), muted));
  }

  async setPlaybackRate(rate: number): Promise<void> {
    if (!this.audioPlayer) return;

    const state = await this.playbackRepo.getState();
    await this.audioPlayer.setPlaybackRate(rate);

    const newState = state.setPlaybackRate(rate);
    await this.playbackRepo.saveState(newState);

    eventBus.publish(new PlaybackRateChanged(rate));
  }

  async playNext(): Promise<void> {
    const queue = await this.queueRepo.findCurrent();
    if (!queue) return;

    const nextIndex = queue.getNextIndex();
    if (nextIndex === null) {
      await this.stop();
      return;
    }

    const nextItem = queue.getItems()[nextIndex];
    if (!nextItem) return;

    const updatedQueue = queue.setCurrentIndex(nextIndex);
    await this.queueRepo.save(updatedQueue);

    const track = await this.loadTrackForQueueItem(nextItem);
    if (track) {
      await this.play(track, this.audioPlayer!);
    }
  }

  async playPrevious(): Promise<void> {
    const queue = await this.queueRepo.findCurrent();
    if (!queue) return;

    const previousIndex = queue.getPreviousIndex();
    if (previousIndex === null) {
      await this.seek(Duration.fromMilliseconds(0));
      return;
    }

    const previousItem = queue.getItems()[previousIndex];
    if (!previousItem) return;

    const updatedQueue = queue.setCurrentIndex(previousIndex);
    await this.queueRepo.save(updatedQueue);

    const track = await this.loadTrackForQueueItem(previousItem);
    if (track) {
      await this.play(track, this.audioPlayer!);
    }
  }

  async togglePlayPause(): Promise<void> {
    const state = await this.playbackRepo.getState();
    if (state.isPlaying()) {
      await this.pause();
    } else {
      await this.resume();
    }
  }

  private async loadTrackForQueueItem(item: { trackId: { getValue(): string } }): Promise<Track | null> {
    return null;
  }

  private startPositionUpdates(): void {
    this.stopPositionUpdates();
    this.positionUpdateInterval = setInterval(async () => {
      if (this.audioPlayer) {
        const position = await this.audioPlayer.getPosition();
        this.handlePositionChange(position);
      }
    }, 500);
  }

  private stopPositionUpdates(): void {
    if (this.positionUpdateInterval) {
      clearInterval(this.positionUpdateInterval);
      this.positionUpdateInterval = null;
    }
  }

  private async handlePositionChange(positionMs: number): Promise<void> {
    const state = await this.playbackRepo.getState();
    const position = Duration.fromMilliseconds(positionMs);
    const newState = state.setPosition(position);
    await this.playbackRepo.saveState(newState);

    eventBus.publish(
      new PlaybackPositionChanged(
        state.getCurrentTrackId()!,
        positionMs,
        this.currentTrackDuration.getMilliseconds(),
      ),
    );
  }

  private async handlePlaybackStatusChange(status: PlaybackStatus): Promise<void> {
    const state = await this.playbackRepo.getState();
    if (state.getStatus() !== status) {
      const newState = state.setStatus(status);
      await this.playbackRepo.saveState(newState);

      eventBus.publish(
        new PlaybackStatusChanged(
          state.getCurrentTrackId(),
          state.getStatus(),
          status,
        ),
      );
    }
  }

  private async handlePlaybackError(error: string): Promise<void> {
    const state = await this.playbackRepo.getState();
    const newState = state.setError(error);
    await this.playbackRepo.saveState(newState);

    eventBus.publish(
      new PlaybackErrorOccurred(state.getCurrentTrackId(), error),
    );
  }

  private async handlePlaybackComplete(): Promise<void> {
    const queue = await this.queueRepo.findCurrent();
    if (!queue) {
      await this.stop();
      return;
    }

    const nextIndex = queue.getNextIndex();
    if (nextIndex !== null) {
      await this.playNext();
    } else {
      await this.stop();
    }
  }

  updateConfig(config: Partial<PlaybackEngineConfig>): void {
    this.config = { ...this.config, ...config };
  }

  getConfig(): PlaybackEngineConfig {
    return { ...this.config };
  }
}