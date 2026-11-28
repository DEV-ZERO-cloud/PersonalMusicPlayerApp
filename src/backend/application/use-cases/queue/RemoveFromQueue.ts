import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { QueueManager } from '../../../../domain/services/QueueManager';
import { TrackId } from '../../../../domain/value_objects/TrackId';

export interface RemoveFromQueueInput {
  trackId: string;
}

export class RemoveFromQueue {
  private queueManager = container.resolve<QueueManager>(TOKENS.QueueManager);

  async execute(input: RemoveFromQueueInput): Promise<void> {
    const trackId = { getValue: () => input.trackId } as TrackId;
    await this.queueManager.removeTrack(trackId);
  }
}