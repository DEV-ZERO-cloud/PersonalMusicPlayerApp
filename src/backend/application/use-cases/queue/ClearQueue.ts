import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { QueueManager } from '../../../../domain/services/QueueManager';

export class ClearQueue {
  private queueManager = container.resolve<QueueManager>(TOKENS.QueueManager);

  async execute(): Promise<void> {
    await this.queueManager.clearQueue();
  }
}