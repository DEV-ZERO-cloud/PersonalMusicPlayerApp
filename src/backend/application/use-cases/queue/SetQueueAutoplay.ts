import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { QueueManager } from '../../../../domain/services/QueueManager';

export interface SetQueueAutoplayInput {
  enabled: boolean;
}

export class SetQueueAutoplay {
  private queueManager = container.resolve<QueueManager>(TOKENS.QueueManager);

  async execute(input: SetQueueAutoplayInput): Promise<void> {
    await this.queueManager.setAutoplay(input.enabled);
  }
}