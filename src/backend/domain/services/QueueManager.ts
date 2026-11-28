import { Queue } from '../entities/Queue';
import { Track } from '../entities/Track';
import { TrackId } from '../value_objects/TrackId';
import { Duration } from '../value_objects/Duration';
import { QueueRepository } from '../repositories/QueueRepository';
import { TrackRepository } from '../repositories/TrackRepository';
import { eventBus } from '../../events/EventBus';
import {
  QueueCreated,
  QueueCleared,
  TrackAddedToQueue,
  TrackRemovedFromQueue,
  QueueReordered,
  QueueCurrentIndexChanged,
  QueueShuffleToggled,
  QueueRepeatModeChanged,
  QueueAutoplayToggled,
} from '../events/QueueEvents';

export class QueueManager {
  private queueRepo: QueueRepository;
  private trackRepo: TrackRepository;

  constructor(queueRepo: QueueRepository, trackRepo: TrackRepository) {
    this.queueRepo = queueRepo;
    this.trackRepo = trackRepo;
  }

  async getCurrentQueue(): Promise<Queue> {
    let queue = await this.queueRepo.findCurrent();
    if (!queue) {
      queue = Queue.create();
      await this.queueRepo.save(queue);
      eventBus.publish(new QueueCreated(queue.getId()));
    }
    return queue;
  }

  async addTrack(trackId: TrackId, source: 'user' | 'autoplay' | 'history' = 'user'): Promise<Queue> {
    const queue = await this.getCurrentQueue();
    const track = await this.trackRepo.findById(trackId);
    if (!track) {
      throw new Error(`Track ${trackId.getValue()} not found`);
    }

    const index = queue.getItems().length;
    const updatedQueue = queue.addTrack(trackId, track.getDuration(), source);
    await this.queueRepo.save(updatedQueue);

    eventBus.publish(new TrackAddedToQueue(queue.getId(), trackId, index, source));
    return updatedQueue;
  }

  async addTracks(trackIds: TrackId[], source: 'user' | 'autoplay' | 'history' = 'user'): Promise<Queue> {
    const queue = await this.getCurrentQueue();
    const tracks = await this.trackRepo.findByIds(trackIds);

    const validTracks = trackIds
      .map((id) => tracks.find((t) => t.getId().equals(id)))
      .filter((t): t is Track => t !== undefined);

    if (validTracks.length === 0) return queue;

    const trackData = validTracks.map((t) => ({
      trackId: t.getId(),
      duration: t.getDuration(),
      source,
    }));

    const updatedQueue = queue.addTracks(trackData);
    await this.queueRepo.save(updatedQueue);

    for (let i = 0; i < trackData.length; i++) {
      eventBus.publish(
        new TrackAddedToQueue(queue.getId(), trackData[i].trackId, queue.getItems().length + i, source),
      );
    }

    return updatedQueue;
  }

  async removeTrack(trackId: TrackId): Promise<Queue> {
    const queue = await this.getCurrentQueue();
    const track = await this.trackRepo.findById(trackId);
    if (!track) return queue;

    const index = queue.getItems().findIndex((item) => item.trackId.equals(trackId));
    if (index === -1) return queue;

    const updatedQueue = queue.removeTrack(trackId, track.getDuration());
    await this.queueRepo.save(updatedQueue);

    eventBus.publish(new TrackRemovedFromQueue(queue.getId(), trackId, index));
    return updatedQueue;
  }

  async clearQueue(): Promise<Queue> {
    const queue = await this.getCurrentQueue();
    const updatedQueue = queue.clear();
    await this.queueRepo.save(updatedQueue);

    eventBus.publish(new QueueCleared(queue.getId()));
    return updatedQueue;
  }

  async setCurrentIndex(index: number): Promise<Queue> {
    const queue = await this.getCurrentQueue();
    const previousIndex = queue.getCurrentIndex();

    if (index === previousIndex) return queue;

    const updatedQueue = queue.setCurrentIndex(index);
    await this.queueRepo.save(updatedQueue);

    eventBus.publish(new QueueCurrentIndexChanged(queue.getId(), previousIndex, index));
    return updatedQueue;
  }

  async moveItem(fromIndex: number, toIndex: number): Promise<Queue> {
    const queue = await this.getCurrentQueue();
    const updatedQueue = queue.moveItem(fromIndex, toIndex);
    await this.queueRepo.save(updatedQueue);

    eventBus.publish(new QueueReordered(queue.getId(), fromIndex, toIndex));
    return updatedQueue;
  }

  async reorderItems(newItems: Array<{ trackId: TrackId; source?: 'user' | 'autoplay' | 'history' }>): Promise<Queue> {
    const queue = await this.getCurrentQueue();
    const queueItems = newItems.map((item) => ({
      trackId: item.trackId,
      addedAt: new Date(),
      source: item.source ?? 'user',
    }));
    const updatedQueue = queue.reorderItems(queueItems);
    await this.queueRepo.save(updatedQueue);

    eventBus.publish(new QueueReordered(queue.getId(), 0, 0));
    return updatedQueue;
  }

  async setShuffle(enabled: boolean): Promise<Queue> {
    const queue = await this.getCurrentQueue();
    if (queue.isShuffle() === enabled) return queue;

    const updatedQueue = queue.setShuffle(enabled);
    await this.queueRepo.save(updatedQueue);

    eventBus.publish(new QueueShuffleToggled(queue.getId(), enabled));
    return updatedQueue;
  }

  async setRepeatMode(mode: 'off' | 'all' | 'one'): Promise<Queue> {
    const queue = await this.getCurrentQueue();
    if (queue.getRepeatMode() === mode) return queue;

    const updatedQueue = queue.setRepeatMode(mode);
    await this.queueRepo.save(updatedQueue);

    eventBus.publish(new QueueRepeatModeChanged(queue.getId(), mode));
    return updatedQueue;
  }

  async setAutoplay(enabled: boolean): Promise<Queue> {
    const queue = await this.getCurrentQueue();
    if (queue.isAutoplay() === enabled) return queue;

    const updatedQueue = queue.setAutoplay(enabled);
    await this.queueRepo.save(updatedQueue);

    eventBus.publish(new QueueAutoplayToggled(queue.getId(), enabled));
    return updatedQueue;
  }

  async playNext(): Promise<Queue> {
    const queue = await this.getCurrentQueue();
    const nextIndex = queue.getNextIndex();

    if (nextIndex === null) {
      return queue;
    }

    return this.setCurrentIndex(nextIndex);
  }

  async playPrevious(): Promise<Queue> {
    const queue = await this.getCurrentQueue();
    const previousIndex = queue.getPreviousIndex();

    if (previousIndex === null) {
      return queue;
    }

    return this.setCurrentIndex(previousIndex);
  }

  async replaceQueue(trackIds: TrackId[], startIndex = 0): Promise<Queue> {
    await this.clearQueue();
    return this.addTracks(trackIds);
  }

  getUpcomingTracks(queue: Queue, limit?: number): Array<{ trackId: TrackId; index: number }> {
    return queue
      .getUpcoming(limit)
      .map((item, index) => ({ trackId: item.trackId, index: queue.getCurrentIndex() + 1 + index }));
  }

  getHistoryTracks(queue: Queue, limit?: number): Array<{ trackId: TrackId; index: number }> {
    return queue
      .getHistory(limit)
      .map((item, index) => ({ trackId: item.trackId, index: queue.getCurrentIndex() - 1 - index }));
  }
}