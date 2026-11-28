import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { QueueManager } from '../../../../domain/services/QueueManager';

export class GetCurrentQueue {
  private queueManager = container.resolve<QueueManager>(TOKENS.QueueManager);

  async execute(): Promise<any> {
    return this.queueManager.getCurrentQueue();
  }
}