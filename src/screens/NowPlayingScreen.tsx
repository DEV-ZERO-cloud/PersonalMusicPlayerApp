import React, { useRef, useState } from 'react';
import { AudioDevice, RepeatMode, Track, UserPlaylist } from '../types/music';
import { formatTime } from '../utils/formatTime';
import { ResonanceImage } from '../components/ResonanceImage';
import { AddToPlaylistSheet } from '../components/AddToPlaylistSheet';

interface NowPlayingScreenProps {
  track: Track;
  isPlaying: boolean;
  currentSeconds: number;
  isShuffle: boolean;
  repeatMode: RepeatMode;
  activeDevice: AudioDevice;
  devices: AudioDevice[];
  onCollapse: () => void;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
  onSeek: (seconds: number) => void;
  onToggleShuffle: () => void;
  onCycleRepeat: () => void;
  onToggleFavorite: (trackId: string) => void;
  onSelectDevice: (device: AudioDevice) => void;
  onOpenQueue: () => void;
  onOpenEditTrack: (trackId: string) => void;
  onAddToQueue: (trackId: string) => void;
  playlists: UserPlaylist[];
  allTracks: Track[];
  onAddToPlaylist: (playlistId: string) => void;
  onCreatePlaylist: (title: string, description?: string, artworkUrl?: string) => void;
}

export const NowPlayingScreen: React.FC<NowPlayingScreenProps> = ({
  track,
  isPlaying,
  currentSeconds,
  isShuffle,
  repeatMode,
  activeDevice,
  devices,
  onCollapse,
  onTogglePlay,
  onNext,
  onPrev,
  onSeek,
  onToggleShuffle,
  onCycleRepeat,
  onToggleFavorite,
  onSelectDevice,
  onOpenQueue,
  onOpenEditTrack,
  onAddToQueue,
  playlists,
  allTracks,
  onAddToPlaylist,
  onCreatePlaylist,
}) => {
  const scrubberRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const [showLyrics, setShowLyrics] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showDevices, setShowDevices] = useState(false);
  const [showAddToPlaylist, setShowAddToPlaylist] = useState(false);

  const duration = Math.max(1, track.durationSeconds);
  const pct = Math.min(100, Math.max(0, (currentSeconds / duration) * 100));
  const remaining = Math.max(0, duration - currentSeconds);

  const computeSeekFromEvent = (clientX: number) => {
    if (!scrubberRef.current) return;
    const rect = scrubberRef.current.getBoundingClientRect();
    const bounded = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const fraction = rect.width > 0 ? bounded / rect.width : 0;
    onSeek(Math.round(fraction * duration));
  };

  const activeLyricIndex = track.lyrics.reduce((acc, line, idx) => {
    return currentSeconds >= line.time ? idx : acc;
  }, 0);

  return (
    <React.Fragment>
      <div className="relative flex flex-col w-full min-h-[calc(100dvh-10rem)] pb-24 lg:pb-10 select-none">
      {/* Blurred Ambient Artwork Backdrop */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none select-none z-0 lg:left-64">
        <ResonanceImage
          src={track.artworkUrl}
          alt=""
          className="w-full h-full object-cover scale-125 blur-3xl opacity-40 brightness-50"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#131317]/80 via-[#131317]/65 to-[#131317]/95 backdrop-blur-md" />
      </div>

      <div className="relative z-10 flex flex-col w-full max-w-5xl mx-auto">
        {/* Internal Context Header Bar */}
        <div className="flex items-center justify-between w-full py-2 mb-2 px-4 lg:px-8">
          <button
            type="button"
            aria-label="Collapse player"
            onClick={onCollapse}
            className="w-11 h-11 flex items-center justify-center rounded-full bg-[#1b1b1f] text-[#e4e1e7] hover:bg-[#1f1f23] active:scale-95 transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-[24px]">keyboard_arrow_down</span>
          </button>

          <div className="flex flex-col items-center justify-center max-w-[230px] text-center px-2">
            <span className="text-[10px] leading-[12px] tracking-[0.08em] text-[#bacbb8] uppercase font-bold truncate w-full">
              Playing from Playlist
            </span>
            <span className="text-[12px] leading-[16px] tracking-[0.02em] text-[#e4e1e7] font-semibold truncate w-full mt-0.5">
              {track.playlistContext}
            </span>
          </div>

          <div className="relative">
            <button
              type="button"
              aria-label="More options"
              onClick={() => setShowMoreMenu((v) => !v)}
              className="w-11 h-11 flex items-center justify-center rounded-full bg-[#1b1b1f] text-[#e4e1e7] hover:bg-[#1f1f23] active:scale-95 transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">more_horiz</span>
            </button>

            {showMoreMenu && (
              <>
                <div
                  className="fixed inset-0 z-20"
                  onClick={() => setShowMoreMenu(false)}
                />
                <div className="absolute right-0 top-12 z-30 w-52 rounded-2xl bg-[#1f1f23] border border-white/10 shadow-2xl py-1.5 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => {
                      setShowMoreMenu(false);
                      onOpenEditTrack(track.id);
                    }}
                    className="w-full px-4 py-2.5 flex items-center gap-3 text-[13px] font-medium text-[#e4e1e7] hover:bg-[#2a292e] transition-colors text-left cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px] text-[#6fff91]">edit</span>
                    <span>Edit Track Info</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowMoreMenu(false);
                      setShowAddToPlaylist(true);
                    }}
                    className="w-full px-4 py-2.5 flex items-center gap-3 text-[13px] font-medium text-[#e4e1e7] hover:bg-[#2a292e] transition-colors text-left cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px] text-[#10e56a]">playlist_add</span>
                    <span>Add to Playlist</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowMoreMenu(false);
                      onAddToQueue(track.id);
                    }}
                    className="w-full px-4 py-2.5 flex items-center gap-3 text-[13px] font-medium text-[#e4e1e7] hover:bg-[#2a292e] transition-colors text-left cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px] text-[#c6c6c7]">add_to_queue</span>
                    <span>Add to Queue</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowMoreMenu(false);
                      onOpenQueue();
                    }}
                    className="w-full px-4 py-2.5 flex items-center gap-3 text-[13px] font-medium text-[#e4e1e7] hover:bg-[#2a292e] transition-colors text-left cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px] text-[#c6c6c7]">queue_music</span>
                    <span>View Up Next</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Main Responsive Player Grid (1 col mobile, 2 cols desktop when lyrics open or centered player) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center px-4 lg:px-8 mt-2">
          {/* Left Column: Hero Artwork or Lyrics */}
          <div className={`${showLyrics ? 'lg:col-span-6' : 'lg:col-span-12'} flex flex-col items-center`}>
            {!showLyrics ? (
              <div className="flex flex-col items-center justify-center w-full my-2">
                <div className="relative w-full max-w-[320px] lg:max-w-[360px] mx-auto aspect-square rounded-3xl bg-[#0e0e12] overflow-hidden shadow-2xl flex items-center justify-center border border-white/5">
                  <ResonanceImage
                    src={track.artworkUrl}
                    alt={`${track.title} album artwork`}
                    className="w-full h-full object-cover"
                  />
                  {track.masteredForResonance && (
                    <div className="absolute top-3 right-3 px-2.5 py-1 bg-[#0e0e12]/90 rounded-full flex items-center gap-1 shadow-sm">
                      <span className="material-symbols-outlined text-[#10e56a] text-[14px] icon-filled">
                        graphic_eq
                      </span>
                      <span className="text-[10px] leading-[12px] tracking-[0.05em] text-[#10e56a] font-bold">
                        LOSSLESS
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="w-full max-w-[360px] lg:max-w-md mx-auto aspect-square rounded-3xl bg-[#1b1b1f]/90 border border-white/10 p-5 flex flex-col overflow-hidden shadow-2xl">
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-white/5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#6fff91]">
                    Synced Notes &amp; Lyrics
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowLyrics(false)}
                    className="text-[12px] text-[#c6c6c7] hover:text-[#e4e1e7] cursor-pointer"
                  >
                    Artwork
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto no-scrollbar space-y-3 pr-1">
                  {track.lyrics.map((line, index) => {
                    const isCurrent = index === activeLyricIndex;
                    return (
                      <button
                        key={`${line.time}-${index}`}
                        type="button"
                        onClick={() => onSeek(line.time)}
                        className={`block w-full text-left transition-all cursor-pointer rounded-xl px-2.5 py-1.5 ${
                          isCurrent
                            ? 'text-[#6fff91] font-bold text-[17px] bg-[#2a292e]/70'
                            : 'text-[#c6c6c7]/75 hover:text-[#e4e1e7] text-[14px]'
                        }`}
                      >
                        <span className="font-mono text-[10px] text-[#859583] mr-2 tabular-nums">
                          {formatTime(line.time)}
                        </span>
                        {line.text}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Controls Column */}
          <div
            className={`${
              showLyrics ? 'lg:col-span-6' : 'lg:col-span-12 max-w-xl mx-auto w-full'
            } flex flex-col w-full`}
          >
            {/* Track Meta & Favorite */}
            <div className="flex items-center justify-between w-full mt-4 mb-2 px-2">
              <div className="flex flex-col min-w-0 pr-4">
                <h2 className="font-display text-[24px] leading-[30px] tracking-[-0.02em] text-[#e4e1e7] font-extrabold truncate">
                  {track.title}
                </h2>
                <p className="text-[14px] leading-[20px] text-[#c6c6c7] font-medium truncate mt-0.5">
                  {track.artist}
                </p>
              </div>
              <button
                type="button"
                aria-label={track.isFavorite ? 'Remove favorite' : 'Favorite track'}
                onClick={() => onToggleFavorite(track.id)}
                className={`w-11 h-11 shrink-0 flex items-center justify-center rounded-full bg-[#1f1f23] hover:bg-[#2a292e] active:scale-90 transition-all cursor-pointer ${
                  track.isFavorite ? 'text-[#10e56a]' : 'text-[#c6c6c7]'
                }`}
              >
                <span
                  className={`material-symbols-outlined text-[24px] ${
                    track.isFavorite ? 'icon-filled' : ''
                  }`}
                >
                  favorite
                </span>
              </button>
            </div>

            {/* Tactile Audio Scrubber Bar */}
            <div className="flex flex-col w-full px-2 my-3">
              <div
                ref={scrubberRef}
                role="slider"
                aria-label="Track progress"
                aria-valuemin={0}
                aria-valuemax={duration}
                aria-valuenow={currentSeconds}
                tabIndex={0}
                onPointerDown={(e) => {
                  isDraggingRef.current = true;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  computeSeekFromEvent(e.clientX);
                }}
                onPointerMove={(e) => {
                  if (isDraggingRef.current) {
                    computeSeekFromEvent(e.clientX);
                  }
                }}
                onPointerUp={() => {
                  isDraggingRef.current = false;
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowRight') onSeek(Math.min(duration, currentSeconds + 5));
                  if (e.key === 'ArrowLeft') onSeek(Math.max(0, currentSeconds - 5));
                }}
                className="group relative w-full h-7 flex items-center cursor-pointer touch-none focus-visible:outline-none"
              >
                <div className="w-full h-1.5 bg-[#2a292e] rounded-full overflow-hidden relative">
                  <div
                    className="h-full bg-[#10e56a] rounded-full"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div
                  className="absolute w-4 h-4 bg-[#e4e1e7] rounded-full shadow-md -translate-x-1/2 pointer-events-none transition-transform group-active:scale-125"
                  style={{ left: `${pct}%` }}
                />
              </div>
              <div className="flex items-center justify-between w-full mt-1.5 font-mono tabular-nums">
                <span className="text-[11px] text-[#bacbb8] font-medium">
                  {formatTime(currentSeconds)}
                </span>
                <span className="text-[11px] text-[#bacbb8] font-medium">
                  -{formatTime(remaining)}
                </span>
              </div>
            </div>

            {/* Primary Playback Mechanism */}
            <div className="flex items-center justify-between w-full px-2 my-4">
              <button
                type="button"
                aria-label="Shuffle"
                onClick={onToggleShuffle}
                className={`w-11 h-11 flex items-center justify-center rounded-full bg-[#1b1b1f] hover:bg-[#1f1f23] active:scale-95 transition-all cursor-pointer ${
                  isShuffle ? 'text-[#10e56a]' : 'text-[#c6c6c7]'
                }`}
              >
                <span className="material-symbols-outlined text-[22px]">shuffle</span>
              </button>

              <button
                type="button"
                aria-label="Previous Track"
                onClick={onPrev}
                className="w-12 h-12 flex items-center justify-center rounded-full bg-[#1f1f23] text-[#e4e1e7] hover:bg-[#2a292e] active:scale-90 transition-all cursor-pointer"
              >
                <span className="material-symbols-outlined text-[30px] icon-filled">
                  skip_previous
                </span>
              </button>

              <button
                type="button"
                aria-label={isPlaying ? 'Pause' : 'Play'}
                onClick={onTogglePlay}
                className="w-16 h-16 flex items-center justify-center rounded-full bg-[#10e56a] text-[#006128] shadow-xl active:scale-95 transition-transform hover:brightness-105 shrink-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[36px] icon-filled">
                  {isPlaying ? 'pause' : 'play_arrow'}
                </span>
              </button>

              <button
                type="button"
                aria-label="Next Track"
                onClick={onNext}
                className="w-12 h-12 flex items-center justify-center rounded-full bg-[#1f1f23] text-[#e4e1e7] hover:bg-[#2a292e] active:scale-90 transition-all cursor-pointer"
              >
                <span className="material-symbols-outlined text-[30px] icon-filled">
                  skip_next
                </span>
              </button>

              <button
                type="button"
                aria-label={`Repeat mode: ${repeatMode}`}
                onClick={onCycleRepeat}
                className={`w-11 h-11 flex items-center justify-center rounded-full bg-[#1b1b1f] hover:bg-[#1f1f23] active:scale-95 transition-all cursor-pointer ${
                  repeatMode === 'off' ? 'text-[#c6c6c7] hover:text-[#e4e1e7]' : 'text-[#10e56a]'
                }`}
              >
                <span className="material-symbols-outlined text-[22px]">
                  {repeatMode === 'one' ? 'repeat_one' : 'repeat'}
                </span>
              </button>
            </div>

            {/* Bottom Accessory & Device Strip */}
            <div className="relative flex items-center justify-between px-4 py-3 rounded-2xl bg-[#1c1c22] mt-2 mb-4">
              <button
                type="button"
                aria-label="Audio Output"
                onClick={() => setShowDevices((v) => !v)}
                className="flex items-center gap-2 pl-1 pr-2.5 py-1.5 rounded-full bg-[#1f1f23] hover:bg-[#2a292e] text-left active:scale-95 transition-all max-w-[215px] cursor-pointer"
              >
                <div className="w-7 h-7 rounded-full bg-[#10e56a]/15 flex items-center justify-center shrink-0 text-[#10e56a]">
                  <span className="material-symbols-outlined text-[16px]">
                    {activeDevice.icon}
                  </span>
                </div>
                <div className="flex flex-col min-w-0 pr-1">
                  <span className="text-[10px] leading-[12px] text-[#10e56a] font-bold truncate">
                    {activeDevice.name}
                  </span>
                  <span className="text-[9px] leading-tight text-[#bacbb8] font-medium truncate">
                    {activeDevice.spec}
                  </span>
                </div>
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="View Lyrics"
                  onClick={() => setShowLyrics((v) => !v)}
                  className={`h-9 px-3 flex items-center justify-center gap-1 rounded-full active:scale-95 transition-all cursor-pointer ${
                    showLyrics
                      ? 'bg-[#10e56a] text-[#006128]'
                      : 'bg-[#1f1f23] hover:bg-[#2a292e] text-[#e4e1e7]'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">lyrics</span>
                  <span className="text-[10px] font-semibold">Lyrics</span>
                </button>

                <button
                  type="button"
                  aria-label="Open Queue"
                  onClick={onOpenQueue}
                  className="w-9 h-9 flex items-center justify-center rounded-full bg-[#1f1f23] hover:bg-[#2a292e] text-[#e4e1e7] active:scale-95 transition-all relative cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">queue_music</span>
                  <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#10e56a]" />
                </button>
              </div>

              {/* Output Device Switcher Popover */}
              {showDevices && (
                <>
                  <div
                    className="fixed inset-0 z-20"
                    onClick={() => setShowDevices(false)}
                  />
                  <div className="absolute bottom-16 left-0 z-30 w-72 rounded-2xl bg-[#1f1f23] border border-white/10 shadow-2xl p-2">
                    <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#859583]">
                      Audio Output Route
                    </div>
                    {devices.map((dev) => {
                      const isCurrent = dev.id === activeDevice.id;
                      return (
                        <button
                          key={dev.id}
                          type="button"
                          onClick={() => {
                            onSelectDevice(dev);
                            setShowDevices(false);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                            isCurrent
                              ? 'bg-[#2a292e] text-[#6fff91]'
                              : 'text-[#e4e1e7] hover:bg-[#2a292e]/60'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="material-symbols-outlined text-[18px]">
                              {dev.icon}
                            </span>
                            <div className="flex flex-col min-w-0">
                              <span className="text-[13px] font-semibold truncate">
                                {dev.name}
                              </span>
                              <span className="text-[11px] text-[#bacbb8] truncate">
                                {dev.spec}
                              </span>
                            </div>
                          </div>
                          {isCurrent && (
                            <span className="material-symbols-outlined text-[18px] text-[#10e56a]">
                              check
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
</div>
           </div>
</div>
      </div>
    </div>

    <AddToPlaylistSheet
      isOpen={showAddToPlaylist}
      onClose={() => setShowAddToPlaylist(false)}
      track={track}
      playlists={playlists}
      allTracks={allTracks}
      onAddToPlaylist={onAddToPlaylist}
      onCreatePlaylist={onCreatePlaylist}
    />
  </React.Fragment>
  );
  };
