import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { PlaybackEngine } from '../../../../domain/services/PlaybackEngine';

export interface SetPlaybackRateInput {
  rate: number;
}

export class SetPlaybackRate {
  private playbackEngine = container.resolve<PlaybackEngine>(TOKENS.PlaybackEngine);

  async execute(input: SetPlaybackRateInput): Promise<void> {
    await this.playbackEngine.setPlaybackRate(input.rate);
  }
}