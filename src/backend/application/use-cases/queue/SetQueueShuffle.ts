import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { QueueManager } from '../../../../domain/services/QueueManager';

export interface SetQueueShuffleInput {
  enabled: boolean;
}

export class SetQueueShuffle {
  private queueManager = container.resolve<QueueManager>(TOKENS.QueueManager);

  async execute(input: SetQueueShuffleInput): Promise<void> {
    await this.queueManager.setShuffle(input.enabled);
  }
}