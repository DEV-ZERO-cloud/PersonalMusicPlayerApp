import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { PlaybackEngine } from '../../../../domain/services/PlaybackEngine';

export interface SetMutedInput {
  muted: boolean;
}

export class SetMuted {
  private playbackEngine = container.resolve<PlaybackEngine>(TOKENS.PlaybackEngine);

  async execute(input: SetMutedInput): Promise<void> {
    await this.playbackEngine.setMuted(input.muted);
  }
}