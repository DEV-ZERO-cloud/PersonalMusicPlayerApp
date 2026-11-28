import { Queue } from '../entities/Queue';
import { QueueId } from '../value_objects/QueueId';

export interface QueueRepository {
  findById(id: QueueId): Promise<Queue | null>;
  findCurrent(): Promise<Queue | null>;
  save(queue: Queue): Promise<void>;
  delete(id: QueueId): Promise<void>;
  clearCurrent(): Promise<void>;
}