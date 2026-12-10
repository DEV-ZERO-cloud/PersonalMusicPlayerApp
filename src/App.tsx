import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AUDIO_DEVICES,
  INITIAL_AUTOPLAY_IDS,
  INITIAL_HISTORY_IDS,
  INITIAL_TRACKS,
  INITIAL_UP_NEXT_IDS,
} from './data/catalog';
import {
  AppTab,
  AudioDevice,
  CuratedMix,
  MoodFilter,
  OverlayScreen,
  QueueTab,
  RepeatMode,
  Track,
  UserPlaylist,
} from './types/music';
import { audioEngine } from './utils/audioEngine';
import { TopBar } from './components/TopBar';
import { BottomNav } from './components/BottomNav';
import { MiniPlayerDock } from './components/MiniPlayerDock';
import { ProfileModal } from './components/ProfileModal';
import { HomeScreen } from './screens/HomeScreen';
import { NowPlayingScreen } from './screens/NowPlayingScreen';
import { QueueScreen } from './screens/QueueScreen';
import { EditTrackScreen } from './screens/EditTrackScreen';
import { SearchScreen } from './screens/SearchScreen';
import { LibraryScreen } from './screens/LibraryScreen';

const STORAGE_KEY = 'resonance_tracks_v1';
const PLAYLIST_STORAGE_KEY = 'resonance_playlists_v1';

function loadInitialTracks(): Track[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_TRACKS;
    const parsed = JSON.parse(raw) as Track[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.filter((t) => !t.isLocalFile);
    }
  } catch {
    // ignore storage errors
  }
  return INITIAL_TRACKS;
}

function loadInitialPlaylists(): UserPlaylist[] {
  try {
    const raw = localStorage.getItem(PLAYLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as UserPlaylist[];
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return [];
}

export default function App() {
  const [tracks, setTracks] = useState<Track[]>(loadInitialTracks);
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [overlayScreen, setOverlayScreen] = useState<OverlayScreen>('none');
  const [activeQueueTab, setActiveQueueTab] = useState<QueueTab>('up-next');
  const [activeMood, setActiveMood] = useState<MoodFilter>('All');

  const [currentTrackId, setCurrentTrackId] = useState<string>('solaris');
  const [currentSeconds, setCurrentSeconds] = useState<number>(109); // ~44% of Solaris
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isShuffle, setIsShuffle] = useState<boolean>(true);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('off');
  const [autoplayEnabled, setAutoplayEnabled] = useState<boolean>(true);

  const [upNextIds, setUpNextIds] = useState<string[]>(INITIAL_UP_NEXT_IDS);
  const [autoplayIds, setAutoplayIds] = useState<string[]>(INITIAL_AUTOPLAY_IDS);
  const [historyIds, setHistoryIds] = useState<string[]>(INITIAL_HISTORY_IDS);

  const [editingTrackId, setEditingTrackId] = useState<string>('midnight-echoes');
  const [activeDevice, setActiveDevice] = useState<AudioDevice>(AUDIO_DEVICES[0]);
  const [isAudioMuted, setIsAudioMuted] = useState<boolean>(false);
  const [profileOpen, setProfileOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [playlists, setPlaylists] = useState<UserPlaylist[]>(loadInitialPlaylists);
  const [creatingPlaylist, setCreatingPlaylist] = useState<boolean>(false);
  const [addingToPlaylistTrackId, setAddingToPlaylistTrackId] = useState<string | null>(null);

  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2400);
  }, []);

  // Persist non-local track edits
  useEffect(() => {
    try {
      const persistable = tracks.filter((t) => !t.isLocalFile);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persistable));
    } catch {
      // ignore storage quota errors
    }
  }, [tracks]);

  // Persist playlists
  useEffect(() => {
    try {
      localStorage.setItem(PLAYLIST_STORAGE_KEY, JSON.stringify(playlists));
    } catch {
      // ignore storage quota errors
    }
  }, [playlists]);

  const trackMap = useMemo(() => {
    const map = new Map<string, Track>();
    tracks.forEach((t) => map.set(t.id, t));
    return map;
  }, [tracks]);

  const currentTrack = trackMap.get(currentTrackId) || tracks[0];
  const editingTrack = trackMap.get(editingTrackId) || currentTrack;

  const upNextTracks = useMemo(
    () => upNextIds.map((id) => trackMap.get(id)).filter((t): t is Track => Boolean(t)),
    [upNextIds, trackMap]
  );

  const autoplayTracks = useMemo(
    () => autoplayIds.map((id) => trackMap.get(id)).filter((t): t is Track => Boolean(t)),
    [autoplayIds, trackMap]
  );

  const historyTracks = useMemo(
    () => historyIds.map((id) => trackMap.get(id)).filter((t): t is Track => Boolean(t)),
    [historyIds, trackMap]
  );

  const getPlaylistTracks = useCallback((playlist: UserPlaylist): Track[] => {
    return playlist.trackIds.map((id) => trackMap.get(id)).filter((t): t is Track => Boolean(t));
  }, [trackMap]);

  const allPlaylistTracks = useMemo((): Map<string, Track[]> => {
    const map = new Map<string, Track[]>();
    playlists.forEach((p) => {
      map.set(p.id, p.trackIds.map((id) => trackMap.get(id)).filter((t): t is Track => Boolean(t)));
    });
    return map;
  }, [playlists, trackMap]);

  const pushHistory = useCallback((id: string) => {
    setHistoryIds((prev) => [id, ...prev.filter((item) => item !== id)].slice(0, 20));
  }, []);

  // Playlist management functions
  const createPlaylist = useCallback((title: string, description?: string, artworkUrl?: string, initialTrackIds: string[] = []) => {
    const newPlaylist: UserPlaylist = {
      id: `playlist-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      title: title.trim(),
      description: description?.trim(),
      artworkUrl,
      trackIds: initialTrackIds,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setPlaylists((prev) => [...prev, newPlaylist]);
    showToast(`Created playlist "${newPlaylist.title}"`);
    return newPlaylist;
  }, [showToast]);

  const updatePlaylist = useCallback((playlistId: string, updates: Partial<Pick<UserPlaylist, 'title' | 'description' | 'artworkUrl' | 'trackIds'>>) => {
    setPlaylists((prev) =>
      prev.map((p) =>
        p.id === playlistId ? {...p, ...updates, updatedAt: Date.now()} : p
      )
    );
    showToast('Playlist updated');
  }, [showToast]);

  const deletePlaylist = useCallback((playlistId: string) => {
    const playlist = playlists.find((p) => p.id === playlistId);
    setPlaylists((prev) => prev.filter((p) => p.id !== playlistId));
    if (playlist) {
      showToast(`Deleted playlist "${playlist.title}"`);
    }
  }, [playlists, showToast]);

  const addTrackToPlaylist = useCallback((playlistId: string, trackId: string) => {
    setPlaylists((prev) =>
      prev.map((p) =>
        p.id === playlistId && !p.trackIds.includes(trackId)
          ? {...p, trackIds: [...p.trackIds, trackId], updatedAt: Date.now()}
          : p
      )
    );
    const playlist = playlists.find((p) => p.id === playlistId);
    const track = trackMap.get(trackId);
    if (playlist && track) {
      showToast(`Added "${track.title}" to "${playlist.title}"`);
    }
  }, [playlists, trackMap, showToast]);

  const removeTrackFromPlaylist = useCallback((playlistId: string, trackId: string) => {
    setPlaylists((prev) =>
      prev.map((p) =>
        p.id === playlistId
          ? {...p, trackIds: p.trackIds.filter((id) => id !== trackId), updatedAt: Date.now()}
          : p
      )
    );
    showToast('Removed from playlist');
  }, [showToast]);

  const reorderPlaylistTracks = useCallback((playlistId: string, fromIndex: number, toIndex: number) => {
    setPlaylists((prev) =>
      prev.map((p) => {
        if (p.id !== playlistId) return p;
        const next = [...p.trackIds];
        const [moved] = next.splice(fromIndex, 1);
        if (!moved) return p;
        next.splice(toIndex, 0, moved);
        return {...p, trackIds: next, updatedAt: Date.now()};
      })
    );
  }, []);

  const playPlaylist = useCallback((playlist: UserPlaylist) => {
    if (playlist.trackIds.length === 0) return;
    const [firstId, ...restIds] = playlist.trackIds;
    const target = trackMap.get(firstId);
    if (!target) return;

    if (restIds.length > 0) {
      setUpNextIds(restIds);
    }
    setTracks((prev) =>
      prev.map((t) => (t.id === firstId ? {...t, playlistContext: playlist.title} : t))
    );
    setCurrentTrackId(firstId);
    setCurrentSeconds(0);
    setIsPlaying(true);
    audioEngine.startTrack({
      audioObjectUrl: target.audioObjectUrl,
      baseFreq: target.baseFreq,
      seekSeconds: 0,
      shouldPlay: true,
    });
    showToast(`Playing ${playlist.title}`);
  }, [trackMap, showToast]);

  const saveQueueAsPlaylist = useCallback((title: string) => {
    const trackIds = [...upNextIds, ...(autoplayEnabled ? autoplayIds : [])];
    if (trackIds.length === 0) {
      showToast('Queue is empty');
      return;
    }
    createPlaylist(title, undefined, currentTrack?.artworkUrl, trackIds);
  }, [upNextIds, autoplayIds, autoplayEnabled, currentTrack, createPlaylist, showToast]);

  const playTrackById = useCallback(
    (id: string, context?: string) => {
      const target = trackMap.get(id);
      if (!target) return;

      if (currentTrack && currentTrack.id !== id) {
        pushHistory(currentTrack.id);
      }

      if (context) {
        setTracks((prev) =>
          prev.map((t) => (t.id === id ? { ...t, playlistContext: context } : t))
        );
      }

      if (currentTrack && currentTrack.id === id) {
        const nextState = !isPlaying;
        setIsPlaying(nextState);
        audioEngine.setPlaying(nextState, target.baseFreq, target.audioObjectUrl);
        return;
      }

      setCurrentTrackId(id);
      setCurrentSeconds(0);
      setIsPlaying(true);
      audioEngine.startTrack({
        audioObjectUrl: target.audioObjectUrl,
        baseFreq: target.baseFreq,
        seekSeconds: 0,
        shouldPlay: true,
      });
    },
    [trackMap, currentTrack, isPlaying, pushHistory]
  );

  const handleNext = useCallback(() => {
    if (!currentTrack) return;

    if (repeatMode === 'one') {
      setCurrentSeconds(0);
      audioEngine.seek(0);
      setIsPlaying(true);
      return;
    }

    pushHistory(currentTrack.id);

    let nextId: string | undefined;
    if (upNextIds.length > 0) {
      if (isShuffle && upNextIds.length > 1) {
        const randIdx = Math.floor(Math.random() * upNextIds.length);
        nextId = upNextIds[randIdx];
        setUpNextIds((prev) => prev.filter((_, i) => i !== randIdx));
      } else {
        nextId = upNextIds[0];
        setUpNextIds((prev) => prev.slice(1));
      }
    } else if (autoplayEnabled && autoplayIds.length > 0) {
      nextId = autoplayIds[0];
      setAutoplayIds((prev) => [...prev.slice(1), prev[0]]);
    } else if (repeatMode === 'all' && tracks.length > 0) {
      const idx = tracks.findIndex((t) => t.id === currentTrack.id);
      nextId = tracks[(idx + 1) % tracks.length].id;
    } else {
      const idx = tracks.findIndex((t) => t.id === currentTrack.id);
      nextId = tracks[(idx + 1) % tracks.length].id;
    }

    if (nextId) {
      const nextTrack = trackMap.get(nextId);
      if (nextTrack) {
        setCurrentTrackId(nextTrack.id);
        setCurrentSeconds(0);
        setIsPlaying(true);
        audioEngine.startTrack({
          audioObjectUrl: nextTrack.audioObjectUrl,
          baseFreq: nextTrack.baseFreq,
          seekSeconds: 0,
          shouldPlay: true,
        });
      }
    }
  }, [
    currentTrack,
    repeatMode,
    pushHistory,
    upNextIds,
    isShuffle,
    autoplayEnabled,
    autoplayIds,
    tracks,
    trackMap,
  ]);

  const handlePrev = useCallback(() => {
    if (!currentTrack) return;
    if (currentSeconds > 4) {
      setCurrentSeconds(0);
      audioEngine.seek(0);
      return;
    }

    const prevId = historyIds[0];
    if (prevId && trackMap.has(prevId)) {
      setHistoryIds((prev) => prev.slice(1));
      const prevTrack = trackMap.get(prevId)!;
      setCurrentTrackId(prevTrack.id);
      setCurrentSeconds(0);
      setIsPlaying(true);
      audioEngine.startTrack({
        audioObjectUrl: prevTrack.audioObjectUrl,
        baseFreq: prevTrack.baseFreq,
        seekSeconds: 0,
        shouldPlay: true,
      });
    } else {
      const idx = tracks.findIndex((t) => t.id === currentTrack.id);
      const fallback = tracks[(idx - 1 + tracks.length) % tracks.length];
      if (fallback) {
        setCurrentTrackId(fallback.id);
        setCurrentSeconds(0);
        setIsPlaying(true);
        audioEngine.startTrack({
          audioObjectUrl: fallback.audioObjectUrl,
          baseFreq: fallback.baseFreq,
          seekSeconds: 0,
          shouldPlay: true,
        });
      }
    }
  }, [currentTrack, currentSeconds, historyIds, trackMap, tracks]);

  // Playback progress timer
  useEffect(() => {
    if (!isPlaying || !currentTrack) return;
    const interval = window.setInterval(() => {
      setCurrentSeconds((prev) => {
        if (prev + 1 >= currentTrack.durationSeconds) {
          handleNext();
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isPlaying, currentTrack, handleNext]);

  const handleTogglePlay = useCallback(() => {
    if (!currentTrack) return;
    const next = !isPlaying;
    setIsPlaying(next);
    audioEngine.setPlaying(next, currentTrack.baseFreq, currentTrack.audioObjectUrl);
  }, [isPlaying, currentTrack]);

  // Spacebar play/pause shortcut outside form fields
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON') return;
      if (e.code === 'Space') {
        e.preventDefault();
        handleTogglePlay();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleTogglePlay]);

  const handleSeek = (seconds: number) => {
    setCurrentSeconds(seconds);
    audioEngine.seek(seconds);
  };

  const handleToggleFavorite = (trackId: string) => {
    setTracks((prev) =>
      prev.map((t) => (t.id === trackId ? { ...t, isFavorite: !t.isFavorite } : t))
    );
  };

  const handleAddToQueue = (trackId: string) => {
    const target = trackMap.get(trackId);
    if (!target) return;
    setUpNextIds((prev) => [...prev, trackId]);
    showToast(`Added "${target.title}" to Up Next`);
  };

  const handlePlayMix = (mix: CuratedMix) => {
    const [firstId, ...restIds] = mix.trackIds;
    if (!firstId) return;
    if (restIds.length > 0) {
      setUpNextIds(restIds);
    }
    const target = trackMap.get(firstId);
    if (!target) return;

    setTracks((prev) =>
      prev.map((t) => (t.id === firstId ? { ...t, playlistContext: mix.title } : t))
    );
    setCurrentTrackId(firstId);
    setCurrentSeconds(0);
    setIsPlaying(true);
    audioEngine.startTrack({
      audioObjectUrl: target.audioObjectUrl,
      baseFreq: target.baseFreq,
      seekSeconds: 0,
      shouldPlay: true,
    });
    showToast(`Playing ${mix.title}`);
  };

  const handleReorderUpNext = (fromIndex: number, toIndex: number) => {
    setUpNextIds((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      if (!moved) return prev;
      next.splice(toIndex, 0, moved);
      return next;
    });
  };

  const handleShuffleQueue = () => {
    setUpNextIds((prev) => {
      const arr = [...prev];
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    });
    showToast('Queue shuffled');
  };

  const handleAddLocalAudioFile = (file: File) => {
    const objectUrl = URL.createObjectURL(file);
    const cleanedTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ');
    const probe = new Audio(objectUrl);

    const finalizeTrack = (durationSecs: number) => {
      const newId = `local-${Date.now()}`;
      const newTrack: Track = {
        id: newId,
        title: cleanedTitle || 'Untitled Audio',
        artist: 'Local Studio File',
        album: 'Imported Audio',
        releaseType: 'Local',
        year: new Date().getFullYear(),
        trackNumber: 1,
        bpm: 120,
        durationSeconds: Math.max(15, Math.round(durationSecs || 180)),
        artworkUrl: currentTrack.artworkUrl,
        originalArtworkUrl: currentTrack.artworkUrl,
        genre: 'Electronica',
        moods: ['All', 'Focus'],
        moodTags: ['Local File', 'Lossless'],
        explicit: false,
        masteredForResonance: true,
        losslessSpec: file.name.toLowerCase().endsWith('.flac') || file.name.toLowerCase().endsWith('.wav')
          ? '24-bit • Lossless PCM'
          : 'Local Audio Stream',
        isFavorite: false,
        playlistContext: 'Imported Local Files',
        baseFreq: 196,
        audioObjectUrl: objectUrl,
        isLocalFile: true,
        lyrics: [{ time: 0, text: `[Local File: ${file.name}]` }],
      };

      setTracks((prev) => [newTrack, ...prev]);
      setCurrentTrackId(newId);
      setCurrentSeconds(0);
      setIsPlaying(true);
      audioEngine.startTrack({
        audioObjectUrl: objectUrl,
        baseFreq: 196,
        seekSeconds: 0,
        shouldPlay: true,
      });
      showToast(`Loaded "${newTrack.title}"`);
    };

    probe.addEventListener('loadedmetadata', () => {
      finalizeTrack(probe.duration);
    });
    probe.addEventListener('error', () => {
      finalizeTrack(180);
    });
  };

  const handleSaveTrackInfo = (updated: Track) => {
    setTracks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    showToast(`Saved metadata for "${updated.title}"`);
  };

  const handleRemoveTrack = (trackId: string) => {
    if (tracks.length <= 1) {
      showToast('Cannot remove the last remaining track');
      return;
    }
    const remaining = tracks.filter((t) => t.id !== trackId);
    setTracks(remaining);
    setUpNextIds((prev) => prev.filter((id) => id !== trackId));
    setAutoplayIds((prev) => prev.filter((id) => id !== trackId));
    setHistoryIds((prev) => prev.filter((id) => id !== trackId));

    if (currentTrackId === trackId && remaining[0]) {
      setCurrentTrackId(remaining[0].id);
      setCurrentSeconds(0);
      setIsPlaying(false);
      audioEngine.setPlaying(false, remaining[0].baseFreq, remaining[0].audioObjectUrl);
    }
    setOverlayScreen('none');
    showToast('Track removed from library');
  };

  const handleToggleAudioMute = () => {
    const next = !isAudioMuted;
    setIsAudioMuted(next);
    if (currentTrack) {
      audioEngine.setMuted(next, isPlaying, currentTrack.baseFreq, currentTrack.audioObjectUrl);
    }
    showToast(next ? 'Ambient synth audio muted' : 'Ambient synth audio enabled');
  };

  const handleResetLibrary = () => {
    localStorage.removeItem(STORAGE_KEY);
    setTracks(INITIAL_TRACKS);
    setUpNextIds(INITIAL_UP_NEXT_IDS);
    setAutoplayIds(INITIAL_AUTOPLAY_IDS);
    setHistoryIds(INITIAL_HISTORY_IDS);
    setCurrentTrackId('solaris');
    setCurrentSeconds(109);
    setIsPlaying(false);
    audioEngine.setPlaying(false, 220);
    showToast('Catalog & queue restored to defaults');
  };

  const pageTitle =
    overlayScreen === 'queue'
      ? 'Now Playing'
      : overlayScreen === 'edit'
      ? 'Now Playing'
      : activeTab === 'home'
      ? 'Home'
      : activeTab === 'search'
      ? 'Search'
      : activeTab === 'library'
      ? 'Library'
      : 'Now Playing';

  const progressPercent = currentTrack
    ? (currentSeconds / Math.max(1, currentTrack.durationSeconds)) * 100
    : 0;

  return (
    <div className="min-h-screen bg-[#131317] text-[#e4e1e7] flex flex-col">
      <TopBar
        title={pageTitle}
        onLogoClick={() => {
          setOverlayScreen('none');
          setActiveTab('home');
        }}
        onProfileClick={() => setProfileOpen(true)}
        isAudioMuted={isAudioMuted}
        onToggleAudioMute={handleToggleAudioMute}
      />

      <main className="flex-1 pt-16 lg:pl-64 bg-[#131317] min-h-screen">
        {overlayScreen === 'queue' && currentTrack && (
          <QueueScreen
            currentTrack={currentTrack}
            isPlaying={isPlaying}
            upNextTracks={upNextTracks}
            autoplayTracks={autoplayTracks}
            historyTracks={historyTracks}
            autoplayEnabled={autoplayEnabled}
            activeQueueTab={activeQueueTab}
            onSelectQueueTab={setActiveQueueTab}
            onTogglePlay={handleTogglePlay}
            onDismiss={() => setOverlayScreen('none')}
            onClearQueue={() => {
              setUpNextIds([]);
              showToast('Up Next queue cleared');
            }}
            onPlayTrack={(id) => playTrackById(id)}
            onToggleFavorite={handleToggleFavorite}
            onReorderUpNext={handleReorderUpNext}
            onToggleAutoplay={() => setAutoplayEnabled((v) => !v)}
            onAddToQueue={handleAddToQueue}
            onShuffleQueue={handleShuffleQueue}
            onAddLocalAudioFile={handleAddLocalAudioFile}
            onEditTrack={(id) => {
              setEditingTrackId(id);
              setOverlayScreen('edit');
            }}
            onSaveQueueAsPlaylist={saveQueueAsPlaylist}
          />
        )}

        {overlayScreen === 'edit' && editingTrack && (
          <EditTrackScreen
            key={editingTrack.id}
            track={editingTrack}
            onCancel={() => setOverlayScreen('none')}
            onSave={handleSaveTrackInfo}
            onRemoveTrack={handleRemoveTrack}
          />
        )}

        {overlayScreen === 'none' && activeTab === 'home' && (
          <HomeScreen
            tracks={tracks}
            activeMood={activeMood}
            onSelectMood={setActiveMood}
            onPlayMix={handlePlayMix}
            onPlayTrack={(id, ctx) => playTrackById(id, ctx)}
            onAddToQueue={handleAddToQueue}
            onOpenHistory={() => {
              setActiveQueueTab('history');
              setOverlayScreen('queue');
            }}
            onOpenSearch={() => setActiveTab('search')}
            currentTrackId={currentTrack.id}
            isPlaying={isPlaying}
            playlists={playlists}
            onPlayPlaylist={playPlaylist}
          />
        )}

        {overlayScreen === 'none' && activeTab === 'search' && (
          <SearchScreen
            tracks={tracks}
            currentTrackId={currentTrack.id}
            isPlaying={isPlaying}
            onPlayTrack={(id, ctx) => playTrackById(id, ctx)}
            onPlayMix={handlePlayMix}
            onAddToQueue={handleAddToQueue}
            onEditTrack={(id) => {
              setEditingTrackId(id);
              setOverlayScreen('edit');
            }}
          />
        )}

        {overlayScreen === 'none' && activeTab === 'library' && (
          <LibraryScreen
            tracks={tracks}
            currentTrackId={currentTrack.id}
            isPlaying={isPlaying}
            playlists={playlists}
            onPlayTrack={(id, ctx) => playTrackById(id, ctx)}
            onPlayMix={handlePlayMix}
            onPlayPlaylist={playPlaylist}
            onCreatePlaylist={createPlaylist}
            onEditPlaylist={(playlist) => {
              // TODO: Implement edit playlist
            }}
            onDeletePlaylist={deletePlaylist}
            onToggleFavorite={handleToggleFavorite}
            onAddToQueue={handleAddToQueue}
            onEditTrack={(id) => {
              setEditingTrackId(id);
              setOverlayScreen('edit');
            }}
            onAddLocalAudioFile={handleAddLocalAudioFile}
          />
        )}

        {overlayScreen === 'none' && activeTab === 'playing' && currentTrack && (
          <NowPlayingScreen
            track={currentTrack}
            isPlaying={isPlaying}
            currentSeconds={currentSeconds}
            isShuffle={isShuffle}
            repeatMode={repeatMode}
            activeDevice={activeDevice}
            devices={AUDIO_DEVICES}
            onCollapse={() => setActiveTab('home')}
            onTogglePlay={handleTogglePlay}
            onNext={handleNext}
            onPrev={handlePrev}
            onSeek={handleSeek}
            onToggleShuffle={() => setIsShuffle((v) => !v)}
            onCycleRepeat={() =>
              setRepeatMode((prev) => (prev === 'off' ? 'all' : prev === 'all' ? 'one' : 'off'))
            }
            onToggleFavorite={handleToggleFavorite}
            onSelectDevice={(dev) => {
              setActiveDevice(dev);
              showToast(`Audio routed to ${dev.name}`);
            }}
            onOpenQueue={() => {
              setActiveQueueTab('up-next');
              setOverlayScreen('queue');
            }}
            onOpenEditTrack={(id) => {
              setEditingTrackId(id);
              setOverlayScreen('edit');
            }}
            onAddToQueue={handleAddToQueue}
            playlists={playlists}
            allTracks={tracks}
            onAddToPlaylist={(playlistId) => addTrackToPlaylist(playlistId, currentTrack.id)}
            onCreatePlaylist={createPlaylist}
          />
        )}
      </main>

      {/* Floating Mini Player Dock (hidden when on full Now Playing, Queue, or Edit screens) */}
      {overlayScreen === 'none' && activeTab !== 'playing' && currentTrack && (
        <MiniPlayerDock
          track={currentTrack}
          isPlaying={isPlaying}
          progressPercent={progressPercent}
          onTogglePlay={handleTogglePlay}
          onToggleFavorite={handleToggleFavorite}
          onOpenPlayer={() => setActiveTab('playing')}
          onOpenQueue={() => {
            setActiveQueueTab('up-next');
            setOverlayScreen('queue');
          }}
        />
      )}

      <BottomNav
        activeTab={activeTab}
        overlayScreen={overlayScreen}
        onSelectTab={(tab) => {
          setOverlayScreen('none');
          setActiveTab(tab);
        }}
        onOpenQueue={() => {
          setActiveQueueTab('up-next');
          setOverlayScreen('queue');
        }}
        onOpenEditCurrent={() => {
          setEditingTrackId(currentTrack.id);
          setOverlayScreen('edit');
        }}
        queueCount={upNextTracks.length}
      />

      <ProfileModal
        isOpen={profileOpen}
        onClose={() => setProfileOpen(false)}
        activeDevice={activeDevice}
        totalTracks={tracks.length}
        favoriteCount={tracks.filter((t) => t.isFavorite).length}
        isAudioMuted={isAudioMuted}
        onToggleAudioMute={handleToggleAudioMute}
        onResetLibrary={handleResetLibrary}
      />

      {/* Non-intrusive Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 left-1/2 -translate-x-1/2 lg:left-[calc(50%+8rem)] z-50 px-4 py-2 rounded-full bg-[#2a292e] border border-[#10e56a]/40 text-[#e4e1e7] text-[13px] font-medium shadow-2xl pointer-events-none whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
