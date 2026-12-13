import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PlayerState, Track, QueueItem } from '../types/music';
import { mockPlayerState, mockQueue } from '../utils/mockData';

interface PlayerStore extends PlayerState {
  setCurrentTrack: (track: Track | null) => void;
  setQueue: (queue: QueueItem[], startIndex?: number) => void;
  addToQueue: (track: Track, position?: number) => void;
  removeFromQueue: (index: number) => void;
  reorderQueue: (fromIndex: number, toIndex: number) => void;
  clearQueue: () => void;
  setPlaying: (playing: boolean) => void;
  togglePlay: () => void;
  setProgress: (progress: number) => void;
  setDuration: (duration: number) => void;
  setVolume: (volume: number) => void;
  setRepeatMode: (mode: 'off' | 'all' | 'one') => void;
  cycleRepeatMode: () => void;
  setShuffle: (shuffle: boolean) => void;
  toggleShuffle: () => void;
  next: () => void;
  previous: () => void;
  playAtIndex: (index: number) => void;
  reset: () => void;
}

const repeatModes: Array<'off' | 'all' | 'one'> = ['off', 'all', 'one'];

export const usePlayerStore = create<PlayerStore>()(
  persist(
    (set, get) => ({
      ...mockPlayerState,
      queue: mockQueue,

      setCurrentTrack: (track) => set({ currentTrack: track, duration: track?.duration || 0, progress: 0 }),

      setQueue: (queue, startIndex = 0) => set({
        queue,
        currentIndex: Math.min(startIndex, queue.length - 1),
        currentTrack: queue[startIndex]?.track || null,
        duration: queue[startIndex]?.track.duration || 0,
        progress: 0,
      }),

      addToQueue: (track, position) => {
        const { queue, currentIndex } = get();
        const newItem: QueueItem = { track, addedAt: Date.now(), source: 'manual' };
        const newQueue = [...queue];
        const insertIndex = position ?? (currentIndex + 1);
        newQueue.splice(Math.min(insertIndex, newQueue.length), 0, newItem);
        set({ queue: newQueue });
      },

      removeFromQueue: (index) => {
        const { queue, currentIndex } = get();
        if (index < 0 || index >= queue.length) return;
        const newQueue = queue.filter((_, i) => i !== index);
        let newCurrentIndex = currentIndex;
        if (index < currentIndex) newCurrentIndex--;
        else if (index === currentIndex && newQueue.length > 0) {
          newCurrentIndex = Math.min(currentIndex, newQueue.length - 1);
        }
        set({
          queue: newQueue,
          currentIndex: newCurrentIndex,
          currentTrack: newQueue[newCurrentIndex]?.track || null,
        });
      },

      reorderQueue: (fromIndex, toIndex) => {
        const { queue } = get();
        if (fromIndex < 0 || fromIndex >= queue.length || toIndex < 0 || toIndex >= queue.length) return;
        const newQueue = [...queue];
        const [removed] = newQueue.splice(fromIndex, 1);
        newQueue.splice(toIndex, 0, removed);
        let newCurrentIndex = get().currentIndex;
        if (fromIndex === get().currentIndex) newCurrentIndex = toIndex;
        else if (fromIndex < get().currentIndex && toIndex >= get().currentIndex) newCurrentIndex--;
        else if (fromIndex > get().currentIndex && toIndex <= get().currentIndex) newCurrentIndex++;
        set({ queue: newQueue, currentIndex: newCurrentIndex });
      },

      clearQueue: () => set({ queue: [], currentIndex: 0, currentTrack: null, progress: 0, duration: 0 }),

      setPlaying: (playing) => set({ playing }),

      togglePlay: () => set((state) => ({ playing: !state.playing })),

      setProgress: (progress) => set({ progress: Math.max(0, Math.min(100, progress)) }),

      setDuration: (duration) => set({ duration }),

      setVolume: (volume) => set({ volume: Math.max(0, Math.min(1, volume)) }),

      setRepeatMode: (mode) => set({ repeatMode: mode }),

      cycleRepeatMode: () => {
        const currentIndex = repeatModes.indexOf(get().repeatMode);
        const nextIndex = (currentIndex + 1) % repeatModes.length;
        set({ repeatMode: repeatModes[nextIndex] });
      },

      setShuffle: (shuffle) => set({ shuffle }),

      toggleShuffle: () => set((state) => ({ shuffle: !state.shuffle })),

      next: () => {
        const { queue, currentIndex, repeatMode, shuffle } = get();
        if (queue.length === 0) return;
        let nextIndex = currentIndex + 1;
        if (nextIndex >= queue.length) {
          if (repeatMode === 'all') nextIndex = 0;
          else return;
        }
        if (shuffle && queue.length > 1) {
          let randomIndex;
          do {
            randomIndex = Math.floor(Math.random() * queue.length);
          } while (randomIndex === currentIndex);
          nextIndex = randomIndex;
        }
        const track = queue[nextIndex].track;
        set({ currentIndex: nextIndex, currentTrack: track, progress: 0, duration: track.duration, playing: true });
      },

      previous: () => {
        const { queue, currentIndex, progress, repeatMode, shuffle } = get();
        if (queue.length === 0) return;
        if (progress > 3) {
          set({ progress: 0 });
          return;
        }
        let prevIndex = currentIndex - 1;
        if (prevIndex < 0) {
          if (repeatMode === 'all') prevIndex = queue.length - 1;
          else return;
        }
        if (shuffle && queue.length > 1) {
          let randomIndex;
          do {
            randomIndex = Math.floor(Math.random() * queue.length);
          } while (randomIndex === currentIndex);
          prevIndex = randomIndex;
        }
        const track = queue[prevIndex].track;
        set({ currentIndex: prevIndex, currentTrack: track, progress: 0, duration: track.duration, playing: true });
      },

      playAtIndex: (index) => {
        const { queue } = get();
        if (index < 0 || index >= queue.length) return;
        const track = queue[index].track;
        set({ currentIndex: index, currentTrack: track, progress: 0, duration: track.duration, playing: true });
      },

      reset: () => set(mockPlayerState),
    }),
    {
      name: 'player-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        queue: state.queue,
        currentIndex: state.currentIndex,
        volume: state.volume,
        repeatMode: state.repeatMode,
        shuffle: state.shuffle,
      }),
    }
  )
);