import { useState, useEffect, useCallback } from 'react';
import { container } from '../../backend/di/container';
import { TOKENS } from '../../backend/di/tokens';
import { PlaybackEngine } from '../../backend/domain/services/PlaybackEngine';
import { PlaybackState, PlaybackStatus } from '../../backend/domain/entities/PlaybackState';
import { Duration } from '../../backend/domain/value_objects/Duration';
import { TrackId } from '../../backend/domain/value_objects/TrackId';
import { eventBus } from '../../backend/events/EventBus';

export interface PlayerState {
  status: PlaybackStatus;
  currentTrackId: string | null;
  position: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  playbackRate: number;
  error: string | null;
  progress: number;
}

export function usePlayer() {
  const [state, setState] = useState<PlayerState>({
    status: PlaybackStatus.STOPPED,
    currentTrackId: null,
    position: 0,
    duration: 0,
    volume: 1,
    isMuted: false,
    playbackRate: 1,
    error: null,
    progress: 0,
  });

  const playbackEngine = container.resolve<PlaybackEngine>(TOKENS.PlaybackEngine);

  const mapState = useCallback((s: PlaybackState): PlayerState => ({
    status: s.getStatus(),
    currentTrackId: s.getCurrentTrackId()?.getValue() ?? null,
    position: s.getPosition().getMilliseconds(),
    duration: s.getDuration().getMilliseconds(),
    volume: s.getVolume(),
    isMuted: s.isMuted(),
    playbackRate: s.getPlaybackRate(),
    error: s.getError(),
    progress: s.getProgress(),
  }), []);

  useEffect(() => {
    const loadState = async () => {
      const repo = container.resolve<any>(TOKENS.PlaybackRepository);
      const playbackState = await repo.getState();
      setState(mapState(playbackState));
    };
    loadState();

    const unsub = eventBus.subscribe('playback:*', (event: any) => {
      const repo = container.resolve<any>(TOKENS.PlaybackRepository);
      repo.getState().then(mapState).then(setState);
    });

    return () => unsub.unsubscribe();
  }, [mapState]);

  const play = useCallback(async (trackId: string, context?: string, contextId?: string) => {
    const useCase = container.resolve<any>(TOKENS.PlayTrack);
    await useCase.execute({ trackId, context, contextId });
  }, []);

  const pause = useCallback(async () => {
    const useCase = container.resolve<any>(TOKENS.PausePlayback);
    await useCase.execute();
  }, []);

  const resume = useCallback(async () => {
    const useCase = container.resolve<any>(TOKENS.ResumePlayback);
    await useCase.execute();
  }, []);

  const stop = useCallback(async () => {
    const useCase = container.resolve<any>(TOKENS.StopPlayback);
    await useCase.execute();
  }, []);

  const seek = useCallback(async (positionMs: number) => {
    const useCase = container.resolve<any>(TOKENS.SeekTo);
    await useCase.execute({ positionMs });
  }, []);

  const setVolume = useCallback(async (volume: number) => {
    const useCase = container.resolve<any>(TOKENS.SetVolume);
    await useCase.execute({ volume });
  }, []);

  const setMuted = useCallback(async (muted: boolean) => {
    const useCase = container.resolve<any>(TOKENS.SetMuted);
    await useCase.execute({ muted });
  }, []);

  const setPlaybackRate = useCallback(async (rate: number) => {
    const useCase = container.resolve<any>(TOKENS.SetPlaybackRate);
    await useCase.execute({ rate });
  }, []);

  const playNext = useCallback(async () => {
    const useCase = container.resolve<any>(TOKENS.PlayNext);
    await useCase.execute();
  }, []);

  const playPrevious = useCallback(async () => {
    const useCase = container.resolve<any>(TOKENS.PlayPrevious);
    await useCase.execute();
  }, []);

  const togglePlayPause = useCallback(async () => {
    const useCase = container.resolve<any>(TOKENS.TogglePlayPause);
    await useCase.execute();
  }, []);

  return {
    state,
    play,
    pause,
    resume,
    stop,
    seek,
    setVolume,
    setMuted,
    setPlaybackRate,
    playNext,
    playPrevious,
    togglePlayPause,
    isPlaying: state.status === PlaybackStatus.PLAYING,
    isPaused: state.status === PlaybackStatus.PAUSED,
    isStopped: state.status === PlaybackStatus.STOPPED,
    isBuffering: state.status === PlaybackStatus.BUFFERING,
    hasError: state.status === PlaybackStatus.ERROR,
  };
}