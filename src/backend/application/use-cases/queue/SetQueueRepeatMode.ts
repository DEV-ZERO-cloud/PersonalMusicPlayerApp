import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { QueueManager } from '../../../../domain/services/QueueManager';

export interface SetQueueRepeatModeInput {
  mode: 'off' | 'all' | 'one';
}

export class SetQueueRepeatMode {
  private queueManager = container.resolve<QueueManager>(TOKENS.QueueManager);

  async execute(input: SetQueueRepeatModeInput): Promise<void> {
    await this.queueManager.setRepeatMode(input.mode);
  }
}