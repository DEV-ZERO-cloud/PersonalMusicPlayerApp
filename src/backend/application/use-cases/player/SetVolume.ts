import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { PlaybackEngine } from '../../../../domain/services/PlaybackEngine';

export interface SetVolumeInput {
  volume: number;
}

export class SetVolume {
  private playbackEngine = container.resolve<PlaybackEngine>(TOKENS.PlaybackEngine);

  async execute(input: SetVolumeInput): Promise<void> {
    await this.playbackEngine.setVolume(input.volume);
  }
}