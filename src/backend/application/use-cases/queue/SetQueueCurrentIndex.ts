import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { QueueManager } from '../../../../domain/services/QueueManager';

export interface SetQueueCurrentIndexInput {
  index: number;
}

export class SetQueueCurrentIndex {
  private queueManager = container.resolve<QueueManager>(TOKENS.QueueManager);

  async execute(input: SetQueueCurrentIndexInput): Promise<void> {
    await this.queueManager.setCurrentIndex(input.index);
  }
}