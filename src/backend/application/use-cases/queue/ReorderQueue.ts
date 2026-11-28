import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { QueueManager } from '../../../../domain/services/QueueManager';
import { TrackId } from '../../../../domain/value_objects/TrackId';

export interface ReorderQueueInput {
  fromIndex: number;
  toIndex: number;
}

export class ReorderQueue {
  private queueManager = container.resolve<QueueManager>(TOKENS.QueueManager);

  async execute(input: ReorderQueueInput): Promise<void> {
    await this.queueManager.moveItem(input.fromIndex, input.toIndex);
  }
}