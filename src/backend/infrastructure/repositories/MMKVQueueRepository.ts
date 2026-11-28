import { QueueRepository } from '../../../domain/repositories/QueueRepository';
import { Queue } from '../../../domain/entities/Queue';
import { QueueId } from '../../../domain/value_objects/QueueId';
import { TrackId } from '../../../domain/value_objects/TrackId';
import { Duration } from '../../../domain/value_objects/Duration';
import { StoragePort } from '../../../application/ports/StoragePort';

interface QueueItemDTO {
  trackId: string;
  addedAt: string;
  source: string;
  metadata: Record<string, unknown>;
}

interface QueueDTO {
  id: string;
  currentIndex: number;
  items: QueueItemDTO[];
  shuffle: boolean;
  repeatMode: string;
  autoplay: boolean;
  totalDurationMs: number;
  dateCreated: string;
  dateModified: string;
}

const CURRENT_QUEUE_KEY = 'current_queue';

export class MMKVQueueRepository implements QueueRepository {
  constructor(private storage: StoragePort) {}

  async findById(id: QueueId): Promise<Queue | null> {
    const dto = await this.storage.getObject<QueueDTO>(`queue:${id.getValue()}`);
    return dto ? this.toEntity(dto) : null;
  }

  async findCurrent(): Promise<Queue | null> {
    const currentId = await this.storage.getString(CURRENT_QUEUE_KEY);
    if (!currentId) return null;
    return this.findById({ getValue: () => currentId } as QueueId);
  }

  async save(queue: Queue): Promise<void> {
    await this.storage.setObject(`queue:${queue.getId().getValue()}`, this.toDTO(queue));
    await this.storage.setString(CURRENT_QUEUE_KEY, queue.getId().getValue());
  }

  async delete(id: QueueId): Promise<void> {
    await this.storage.delete(`queue:${id.getValue()}`);
    const currentId = await this.storage.getString(CURRENT_QUEUE_KEY);
    if (currentId === id.getValue()) {
      await this.storage.delete(CURRENT_QUEUE_KEY);
    }
  }

  async clearCurrent(): Promise<void> {
    const currentId = await this.storage.getString(CURRENT_QUEUE_KEY);
    if (currentId) {
      await this.storage.delete(`queue:${currentId}`);
      await this.storage.delete(CURRENT_QUEUE_KEY);
    }
  }

  private toDTO(queue: Queue): QueueDTO {
    return {
      id: queue.getId().getValue(),
      currentIndex: queue.getCurrentIndex(),
      items: queue.getItems().map((item) => ({
        trackId: item.trackId.getValue(),
        addedAt: item.addedAt.toISOString(),
        source: item.source,
        metadata: item.metadata ?? {},
      })),
      shuffle: queue.isShuffle(),
      repeatMode: queue.getRepeatMode(),
      autoplay: queue.isAutoplay(),
      totalDurationMs: queue.getTotalDuration().getMilliseconds(),
      dateCreated: queue.getDateCreated().toISOString(),
      dateModified: queue.getDateModified().toISOString(),
    };
  }

  private toEntity(dto: QueueDTO): Queue {
    const { Queue, QueueId, TrackId, Duration, RepeatMode } = require('../../../domain');

    return Queue.reconstruct({
      id: QueueId.create(dto.id),
      currentIndex: dto.currentIndex,
      items: dto.items.map((item) => ({
        trackId: TrackId.create(item.trackId),
        addedAt: new Date(item.addedAt),
        source: item.source as 'user' | 'autoplay' | 'history',
        metadata: item.metadata,
      })),
      shuffle: dto.shuffle,
      repeatMode: dto.repeatMode as RepeatMode,
      autoplay: dto.autoplay,
      totalDuration: Duration.fromMilliseconds(dto.totalDurationMs),
      dateCreated: new Date(dto.dateCreated),
      dateModified: new Date(dto.dateModified),
    });
  }
}