import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { QueueManager } from '../../../../domain/services/QueueManager';
import { TrackId } from '../../../../domain/value_objects/TrackId';

export interface AddToQueueInput {
  trackId: string;
  source?: 'user' | 'autoplay' | 'history';
}

export class AddToQueue {
  private queueManager = container.resolve<QueueManager>(TOKENS.QueueManager);

  async execute(input: AddToQueueInput): Promise<void> {
    const trackId = { getValue: () => input.trackId } as TrackId;
    await this.queueManager.addTrack(trackId, input.source ?? 'user');
  }
}