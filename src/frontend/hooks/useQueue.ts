import { useState, useEffect, useCallback } from 'react';
import { container } from '../../backend/di/container';
import { TOKENS } from '../../backend/di/tokens';
import { QueueManager } from '../../backend/domain/services/QueueManager';
import { Queue, RepeatMode } from '../../backend/domain/entities/Queue';
import { TrackId } from '../../backend/domain/value_objects/TrackId';
import { eventBus } from '../../backend/events/EventBus';

export interface QueueItem {
  trackId: string;
  addedAt: string;
  source: string;
  index: number;
}

export interface QueueState {
  currentIndex: number;
  items: QueueItem[];
  shuffle: boolean;
  repeatMode: RepeatMode;
  autoplay: boolean;
  totalDuration: number;
  itemCount: number;
}

export function useQueue() {
  const [state, setState] = useState<QueueState>({
    currentIndex: -1,
    items: [],
    shuffle: false,
    repeatMode: RepeatMode.OFF,
    autoplay: true,
    totalDuration: 0,
    itemCount: 0,
  });

  const queueManager = container.resolve<QueueManager>(TOKENS.QueueManager);

  const mapState = useCallback((q: Queue): QueueState => ({
    currentIndex: q.getCurrentIndex(),
    items: q.getItems().map((item, index) => ({
      trackId: item.trackId.getValue(),
      addedAt: item.addedAt.toISOString(),
      source: item.source,
      index,
    })),
    shuffle: q.isShuffle(),
    repeatMode: q.getRepeatMode(),
    autoplay: q.isAutoplay(),
    totalDuration: q.getTotalDuration().getMilliseconds(),
    itemCount: q.getItemCount(),
  }), []);

  useEffect(() => {
    const loadQueue = async () => {
      const queue = await queueManager.getCurrentQueue();
      setState(mapState(queue));
    };
    loadQueue();

    const unsub = eventBus.subscribe('queue:*', async () => {
      const queue = await queueManager.getCurrentQueue();
      setState(mapState(queue));
    });

    return () => unsub.unsubscribe();
  }, [mapState]);

  const addTrack = useCallback(async (trackId: string, source?: 'user' | 'autoplay' | 'history') => {
    const useCase = container.resolve<any>(TOKENS.AddToQueue);
    await useCase.execute({ trackId, source });
  }, []);

  const removeTrack = useCallback(async (trackId: string) => {
    const useCase = container.resolve<any>(TOKENS.RemoveFromQueue);
    await useCase.execute({ trackId });
  }, []);

  const clearQueue = useCallback(async () => {
    const useCase = container.resolve<any>(TOKENS.ClearQueue);
    await useCase.execute();
  }, []);

  const setCurrentIndex = useCallback(async (index: number) => {
    const useCase = container.resolve<any>(TOKENS.SetQueueCurrentIndex);
    await useCase.execute({ index });
  }, []);

  const moveItem = useCallback(async (fromIndex: number, toIndex: number) => {
    const useCase = container.resolve<any>(TOKENS.ReorderQueue);
    await useCase.execute({ fromIndex, toIndex });
  }, []);

  const setShuffle = useCallback(async (enabled: boolean) => {
    const useCase = container.resolve<any>(TOKENS.SetQueueShuffle);
    await useCase.execute({ enabled });
  }, []);

  const setRepeatMode = useCallback(async (mode: RepeatMode) => {
    const useCase = container.resolve<any>(TOKENS.SetQueueRepeatMode);
    await useCase.execute({ mode });
  }, []);

  const setAutoplay = useCallback(async (enabled: boolean) => {
    const useCase = container.resolve<any>(TOKENS.SetQueueAutoplay);
    await useCase.execute({ enabled });
  }, []);

  const playNext = useCallback(async () => {
    const useCase = container.resolve<any>(TOKENS.PlayNext);
    await useCase.execute();
  }, []);

  const playPrevious = useCallback(async () => {
    const useCase = container.resolve<any>(TOKENS.PlayPrevious);
    await useCase.execute();
  }, []);

  return {
    state,
    addTrack,
    removeTrack,
    clearQueue,
    setCurrentIndex,
    moveItem,
    setShuffle,
    setRepeatMode,
    setAutoplay,
    playNext,
    playPrevious,
    currentTrack: state.items[state.currentIndex] ?? null,
    upcomingTracks: state.items.slice(state.currentIndex + 1),
    historyTracks: state.items.slice(0, state.currentIndex).reverse(),
  };
}