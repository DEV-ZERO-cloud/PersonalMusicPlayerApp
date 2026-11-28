import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { PlaybackEngine } from '../../../../domain/services/PlaybackEngine';
import { Duration } from '../../../../domain/value_objects/Duration';

export interface SeekToInput {
  positionMs: number;
}

export class SeekTo {
  private playbackEngine = container.resolve<PlaybackEngine>(TOKENS.PlaybackEngine);

  async execute(input: SeekToInput): Promise<void> {
    const position = Duration.fromMilliseconds(input.positionMs);
    await this.playbackEngine.seek(position);
  }
}