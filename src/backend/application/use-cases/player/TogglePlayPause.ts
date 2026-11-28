import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { PlaybackEngine } from '../../../../domain/services/PlaybackEngine';

export class TogglePlayPause {
  private playbackEngine = container.resolve<PlaybackEngine>(TOKENS.PlaybackEngine);

  async execute(): Promise<void> {
    await this.playbackEngine.togglePlayPause();
  }
}