import { QueueId } from '../value_objects/QueueId';
import { TrackId } from '../value_objects/TrackId';
import { Duration } from '../value_objects/Duration';

export enum RepeatMode {
  OFF = 'off',
  ALL = 'all',
  ONE = 'one',
}

export interface QueueItem {
  trackId: TrackId;
  addedAt: Date;
  source: 'user' | 'autoplay' | 'history';
  metadata?: Record<string, unknown>;
}

export interface QueueProps {
  id: QueueId;
  currentIndex: number;
  items: QueueItem[];
  shuffle: boolean;
  repeatMode: RepeatMode;
  autoplay: boolean;
  totalDuration: Duration;
  dateCreated: Date;
  dateModified: Date;
}

export class Queue {
  private constructor(private readonly props: QueueProps) {}

  static create(): Queue {
    return new Queue({
      id: QueueId.generate(),
      currentIndex: -1,
      items: [],
      shuffle: false,
      repeatMode: RepeatMode.OFF,
      autoplay: true,
      totalDuration: Duration.fromMilliseconds(0),
      dateCreated: new Date(),
      dateModified: new Date(),
    });
  }

  static reconstruct(props: QueueProps): Queue {
    return new Queue(props);
  }

  getId(): QueueId {
    return this.props.id;
  }

  getCurrentIndex(): number {
    return this.props.currentIndex;
  }

  getCurrentItem(): QueueItem | null {
    if (this.props.currentIndex < 0 || this.props.currentIndex >= this.props.items.length) {
      return null;
    }
    return this.props.items[this.props.currentIndex];
  }

  getCurrentTrackId(): TrackId | null {
    const item = this.getCurrentItem();
    return item ? item.trackId : null;
  }

  getItems(): QueueItem[] {
    return [...this.props.items];
  }

  getUpcoming(limit?: number): QueueItem[] {
    const start = this.props.currentIndex + 1;
    const items = this.props.items.slice(start);
    return limit ? items.slice(0, limit) : items;
  }

  getHistory(limit?: number): QueueItem[] {
    const items = this.props.items.slice(0, this.props.currentIndex).reverse();
    return limit ? items.slice(0, limit) : items;
  }

  isShuffle(): boolean {
    return this.props.shuffle;
  }

  getRepeatMode(): RepeatMode {
    return this.props.repeatMode;
  }

  isAutoplay(): boolean {
    return this.props.autoplay;
  }

  getTotalDuration(): Duration {
    return this.props.totalDuration;
  }

  getItemCount(): number {
    return this.props.items.length;
  }

  getDateCreated(): Date {
    return this.props.dateCreated;
  }

  getDateModified(): Date {
    return this.props.dateModified;
  }

  setCurrentIndex(index: number): Queue {
    if (index < -1 || index >= this.props.items.length) {
      throw new Error('Invalid queue index');
    }
    return this.withModification({ currentIndex: index });
  }

  setShuffle(enabled: boolean): Queue {
    return this.withModification({ shuffle: enabled });
  }

  setRepeatMode(mode: RepeatMode): Queue {
    return this.withModification({ repeatMode: mode });
  }

  setAutoplay(enabled: boolean): Queue {
    return this.withModification({ autoplay: enabled });
  }

  addTrack(trackId: TrackId, duration: Duration, source: QueueItem['source'] = 'user'): Queue {
    const item: QueueItem = {
      trackId,
      addedAt: new Date(),
      source,
    };
    const items = [...this.props.items, item];
    const totalDuration = this.props.totalDuration.add(duration);
    return this.withModification({ items, totalDuration });
  }

  addTracks(tracks: { trackId: TrackId; duration: Duration; source?: QueueItem['source'] }[]): Queue {
    const items = [...this.props.items];
    let totalDuration = this.props.totalDuration;

    for (const track of tracks) {
      items.push({
        trackId: track.trackId,
        addedAt: new Date(),
        source: track.source ?? 'user',
      });
      totalDuration = totalDuration.add(track.duration);
    }

    return this.withModification({ items, totalDuration });
  }

  removeTrack(trackId: TrackId, duration: Duration): Queue {
    const index = this.props.items.findIndex((item) => item.trackId.equals(trackId));
    if (index === -1) return this;

    const items = this.props.items.filter((item) => !item.trackId.equals(trackId));
    let currentIndex = this.props.currentIndex;

    if (index < currentIndex) {
      currentIndex = Math.max(-1, currentIndex - 1);
    } else if (index === currentIndex) {
      currentIndex = Math.min(currentIndex, items.length - 1);
    }

    const totalDuration = this.props.totalDuration.subtract(duration);
    return this.withModification({ items, currentIndex, totalDuration });
  }

  removeTracks(trackIds: TrackId[]): Queue {
    const idsToRemove = new Set(trackIds.map((id) => id.getValue()));
    const items = this.props.items.filter((item) => !idsToRemove.has(item.trackId.getValue()));
    const removedCount = this.props.items.length - items.length;
    if (removedCount === 0) return this;

    let currentIndex = this.props.currentIndex;
    if (currentIndex >= items.length) {
      currentIndex = items.length - 1;
    }

    return this.withModification({ items, currentIndex });
  }

  clear(): Queue {
    return this.withModification({
      items: [],
      currentIndex: -1,
      totalDuration: Duration.fromMilliseconds(0),
    });
  }

  moveItem(fromIndex: number, toIndex: number): Queue {
    if (fromIndex < 0 || fromIndex >= this.props.items.length) return this;
    if (toIndex < 0 || toIndex >= this.props.items.length) return this;

    const items = [...this.props.items];
    const [removed] = items.splice(fromIndex, 1);
    items.splice(toIndex, 0, removed);

    let currentIndex = this.props.currentIndex;
    if (fromIndex === currentIndex) {
      currentIndex = toIndex;
    } else if (fromIndex < currentIndex && toIndex >= currentIndex) {
      currentIndex--;
    } else if (fromIndex > currentIndex && toIndex <= currentIndex) {
      currentIndex++;
    }

    return this.withModification({ items, currentIndex });
  }

  reorderItems(newItems: QueueItem[]): Queue {
    return this.withModification({ items: newItems });
  }

  getNextIndex(): number | null {
    if (this.props.items.length === 0) return null;
    if (this.props.currentIndex === -1) return 0;

    if (this.props.repeatMode === RepeatMode.ONE) {
      return this.props.currentIndex;
    }

    const nextIndex = this.props.currentIndex + 1;
    if (nextIndex >= this.props.items.length) {
      if (this.props.repeatMode === RepeatMode.ALL) {
        return 0;
      }
      return null;
    }
    return nextIndex;
  }

  getPreviousIndex(): number | null {
    if (this.props.items.length === 0) return null;
    if (this.props.currentIndex <= 0) {
      if (this.props.repeatMode === RepeatMode.ALL) {
        return this.props.items.length - 1;
      }
      return null;
    }
    return this.props.currentIndex - 1;
  }

  private withModification(changes: Partial<QueueProps>): Queue {
    return new Queue({
      ...this.props,
      ...changes,
      dateModified: new Date(),
    });
  }

  toDTO(): QueueProps {
    return { ...this.props };
  }

  equals(other: Queue): boolean {
    return this.props.id.equals(other.props.id);
  }
}