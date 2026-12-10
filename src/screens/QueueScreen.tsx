import React, { useRef, useState } from 'react';
import { QueueTab, Track } from '../types/music';
import { formatTime, formatTotalDuration } from '../utils/formatTime';
import { ResonanceImage } from '../components/ResonanceImage';
import { CreatePlaylistModal } from '../components/CreatePlaylistModal';

interface QueueScreenProps {
  currentTrack: Track;
  isPlaying: boolean;
  upNextTracks: Track[];
  autoplayTracks: Track[];
  historyTracks: Track[];
  autoplayEnabled: boolean;
  activeQueueTab: QueueTab;
  onSelectQueueTab: (tab: QueueTab) => void;
  onTogglePlay: () => void;
  onDismiss: () => void;
  onClearQueue: () => void;
  onPlayTrack: (trackId: string) => void;
  onToggleFavorite: (trackId: string) => void;
  onReorderUpNext: (fromIndex: number, toIndex: number) => void;
  onToggleAutoplay: () => void;
  onAddToQueue: (trackId: string) => void;
  onShuffleQueue: () => void;
  onAddLocalAudioFile: (file: File) => void;
  onEditTrack: (trackId: string) => void;
  onSaveQueueAsPlaylist: (title: string) => void;
}

export const QueueScreen: React.FC<QueueScreenProps> = ({
  currentTrack,
  isPlaying,
  upNextTracks,
  autoplayTracks,
  historyTracks,
  autoplayEnabled,
  activeQueueTab,
  onSelectQueueTab,
  onTogglePlay,
  onDismiss,
  onClearQueue,
  onPlayTrack,
  onToggleFavorite,
  onReorderUpNext,
  onToggleAutoplay,
  onAddToQueue,
  onShuffleQueue,
  onAddLocalAudioFile,
  onEditTrack,
  onSaveQueueAsPlaylist,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [savePlaylistOpen, setSavePlaylistOpen] = useState(false);

  const combinedCount = upNextTracks.length + (autoplayEnabled ? autoplayTracks.length : 0);
  const totalSeconds =
    upNextTracks.reduce((sum, t) => sum + t.durationSeconds, 0) +
    (autoplayEnabled ? autoplayTracks.reduce((sum, t) => sum + t.durationSeconds, 0) : 0);

  const displayedList =
    activeQueueTab === 'up-next'
      ? upNextTracks
      : activeQueueTab === 'autoplay'
      ? autoplayTracks
      : historyTracks;

  const recommendedStationTracks = autoplayTracks.slice(0, 2);

  return (
    <React.Fragment>
      <div className="flex flex-col w-full max-w-3xl mx-auto text-[#e4e1e7] select-none pb-28">
      {/* Top Drag Handle */}
      <div className="w-full flex justify-center pt-2 pb-1">
        <div className="w-10 h-1 rounded-full bg-[#353439]" />
      </div>

      {/* Header */}
      <div className="px-4 lg:px-8 pt-2 pb-4 flex items-center justify-between">
        <div className="flex items-baseline gap-2.5 flex-wrap">
          <h2 className="font-display text-[24px] leading-[30px] tracking-[-0.02em] font-bold text-[#e4e1e7]">
            Queue
          </h2>
          <span className="text-[12px] leading-[16px] tracking-[0.02em] font-semibold text-[#bacbb8] tabular-nums">
            {combinedCount} tracks · {formatTotalDuration(totalSeconds)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={upNextTracks.length === 0 && autoplayTracks.length === 0}
            onClick={() => setSavePlaylistOpen(true)}
            className={`px-3.5 py-1.5 rounded-full bg-[#1b1b1f] text-[#6fff91] hover:bg-[#10e56a]/20 hover:text-[#6fff91] transition-all active:scale-95 text-[12px] font-semibold cursor-pointer ${
              upNextTracks.length === 0 && autoplayTracks.length === 0 ? 'opacity-40 pointer-events-none' : ''
            }`}
          >
            Save as Playlist
          </button>
          <button
            type="button"
            disabled={upNextTracks.length === 0}
            onClick={onClearQueue}
            className={`px-3.5 py-1.5 rounded-full bg-[#1b1b1f] text-[#bacbb8] hover:text-[#ffb4ab] hover:bg-[#1f1f23] transition-all active:scale-95 text-[12px] font-semibold cursor-pointer ${
              upNextTracks.length === 0 ? 'opacity-40 pointer-events-none' : ''
            }`}
          >
            Clear
          </button>
          <button
            type="button"
            aria-label="Dismiss queue sheet"
            onClick={onDismiss}
            className="w-10 h-10 rounded-full bg-[#2a292e] flex items-center justify-center text-[#e4e1e7] hover:bg-[#39393d] transition-all active:scale-90 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">keyboard_arrow_down</span>
          </button>
        </div>
      </div>

      {/* Now Playing Card */}
      <div className="px-4 lg:px-8 mb-5">
        <div className="p-3 bg-[#2a292e] rounded-2xl flex items-center justify-between gap-3">
          <div
            onClick={onDismiss}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onDismiss();
              }
            }}
            className="flex items-center gap-3 min-w-0 flex-1 cursor-pointer"
          >
            <div className="relative w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-[#0e0e12]">
              <ResonanceImage
                src={currentTrack.artworkUrl}
                alt={`${currentTrack.title} cover`}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/45 flex items-end justify-center gap-0.5 pb-2.5">
                <span
                  className={`w-1 h-3.5 bg-[#10e56a] rounded-full ${
                    isPlaying ? 'eq-animate-1' : 'scale-y-50'
                  }`}
                />
                <span
                  className={`w-1 h-5 bg-[#10e56a] rounded-full ${
                    isPlaying ? 'eq-animate-2' : 'scale-y-75'
                  }`}
                />
                <span
                  className={`w-1 h-3 bg-[#10e56a] rounded-full ${
                    isPlaying ? 'eq-animate-3' : 'scale-y-40'
                  }`}
                />
              </div>
            </div>

            <div className="min-w-0 flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] leading-[12px] tracking-[0.06em] font-bold text-[#10e56a] uppercase">
                  Now Playing
                </span>
              </div>
              <p className="text-[16px] leading-[22px] text-[#e4e1e7] font-semibold truncate">
                {currentTrack.title}
              </p>
              <p className="text-[12px] leading-[16px] text-[#c6c6c7] truncate">
                {currentTrack.artist} · {currentTrack.album}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              aria-label={`Edit ${currentTrack.title} info`}
              onClick={() => onEditTrack(currentTrack.id)}
              className="w-10 h-10 rounded-full bg-[#1f1f23] text-[#c6c6c7] hover:text-[#6fff91] flex items-center justify-center transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">edit</span>
            </button>
            <button
              type="button"
              aria-label={isPlaying ? 'Pause playback' : 'Resume playback'}
              onClick={onTogglePlay}
              className="w-10 h-10 rounded-full bg-[#10e56a] text-[#006128] flex items-center justify-center shrink-0 active:scale-90 transition-transform cursor-pointer"
            >
              <span className="material-symbols-outlined text-[24px] icon-filled">
                {isPlaying ? 'pause' : 'play_arrow'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Queue Tabs */}
      <div className="px-4 lg:px-8 mb-5">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => onSelectQueueTab('up-next')}
            className={`px-4 py-2 rounded-full text-[12px] font-semibold shrink-0 transition-transform active:scale-95 cursor-pointer ${
              activeQueueTab === 'up-next'
                ? 'bg-[#e4e1e7] text-[#131317] shadow-sm'
                : 'bg-[#2a292e] text-[#c6c6c7] hover:text-[#e4e1e7]'
            }`}
          >
            Up Next ({upNextTracks.length})
          </button>
          <button
            type="button"
            onClick={() => onSelectQueueTab('autoplay')}
            className={`px-4 py-2 rounded-full text-[12px] font-semibold shrink-0 transition-transform active:scale-95 cursor-pointer ${
              activeQueueTab === 'autoplay'
                ? 'bg-[#e4e1e7] text-[#131317] shadow-sm'
                : 'bg-[#2a292e] text-[#c6c6c7] hover:text-[#e4e1e7]'
            }`}
          >
            Autoplay ({autoplayTracks.length})
          </button>
          <button
            type="button"
            onClick={() => onSelectQueueTab('history')}
            className={`px-4 py-2 rounded-full text-[12px] font-semibold shrink-0 transition-transform active:scale-95 cursor-pointer ${
              activeQueueTab === 'history'
                ? 'bg-[#e4e1e7] text-[#131317] shadow-sm'
                : 'bg-[#2a292e] text-[#c6c6c7] hover:text-[#e4e1e7]'
            }`}
          >
            History ({historyTracks.length})
          </button>
        </div>
      </div>

      {/* Playing Next List */}
      <section className="flex flex-col mb-6">
        <div className="px-4 lg:px-8 mb-2 flex items-center justify-between">
          <span className="text-[10px] leading-[12px] font-bold text-[#c6c6c7] tracking-widest uppercase">
            {activeQueueTab === 'up-next'
              ? 'Playing Next'
              : activeQueueTab === 'autoplay'
              ? 'Autoplay Queue'
              : 'Recently Played'}
          </span>
          {activeQueueTab === 'up-next' && upNextTracks.length > 1 && (
            <span className="text-[10px] leading-[12px] font-bold text-[#10e56a]">
              Drag to reorder
            </span>
          )}
        </div>

        <div className="flex flex-col space-y-1.5 px-4 lg:px-8">
          {displayedList.length === 0 ? (
            <div className="p-6 bg-[#1b1b1f] rounded-2xl text-center flex flex-col items-center justify-center">
              <span className="material-symbols-outlined text-[#c6c6c7] text-[36px] mb-2">
                playlist_remove
              </span>
              <p className="text-[14px] text-[#e4e1e7] font-medium">
                {activeQueueTab === 'up-next' ? 'Queue is empty' : 'No tracks here yet'}
              </p>
              <p className="text-[12px] text-[#c6c6c7] mt-1">
                {activeQueueTab === 'up-next'
                  ? 'Autoplay will continue when track ends'
                  : 'Play tracks from Discovery or Search'}
              </p>
            </div>
          ) : (
            displayedList.map((track, idx) => {
              const isDragging = dragIndex === idx;
              const isDropTarget = dragOverIndex === idx && dragIndex !== null && dragIndex !== idx;
              return (
                <div
                  key={`${track.id}-${idx}`}
                  draggable={activeQueueTab === 'up-next'}
                  onDragStart={() => setDragIndex(idx)}
                  onDragOver={(e) => {
                    if (activeQueueTab !== 'up-next') return;
                    e.preventDefault();
                    setDragOverIndex(idx);
                  }}
                  onDrop={() => {
                    if (activeQueueTab === 'up-next' && dragIndex !== null && dragIndex !== idx) {
                      onReorderUpNext(dragIndex, idx);
                    }
                    setDragIndex(null);
                    setDragOverIndex(null);
                  }}
                  onDragEnd={() => {
                    setDragIndex(null);
                    setDragOverIndex(null);
                  }}
                  onClick={() => onPlayTrack(track.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onPlayTrack(track.id);
                    }
                  }}
                  className={`group bg-[#1b1b1f] hover:bg-[#1f1f23] p-2.5 rounded-2xl flex items-center justify-between transition-all cursor-pointer select-none ${
                    isDragging ? 'opacity-50 scale-[0.98]' : ''
                  } ${isDropTarget ? 'ring-1 ring-[#10e56a]' : ''}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative w-11 h-11 rounded-lg overflow-hidden shrink-0 bg-[#0e0e12]">
                      <ResonanceImage
                        src={track.artworkUrl}
                        alt={`${track.title} cover`}
                        className="w-full h-full object-cover"
                      />
                      <div
                        className={`absolute bottom-1 right-1 px-1 py-0.2 bg-[#0e0e12]/90 rounded text-[9px] font-mono tabular-nums ${
                          idx === 0 ? 'text-[#6fff91]' : 'text-[#c6c6c7]'
                        }`}
                      >
                        {idx + 1}
                      </div>
                    </div>
                    <div className="min-w-0 flex flex-col">
                      <span className="text-[14px] leading-[20px] text-[#e4e1e7] font-semibold truncate group-hover:text-[#6fff91] transition-colors">
                        {track.title}
                      </span>
                      <span className="text-[12px] leading-[16px] text-[#c6c6c7] truncate tabular-nums">
                        {track.artist} · {formatTime(track.durationSeconds)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      aria-label={track.isFavorite ? 'Remove favorite' : 'Favorite track'}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(track.id);
                      }}
                      className={`w-10 h-10 flex items-center justify-center active:scale-90 transition-transform cursor-pointer ${
                        track.isFavorite ? 'text-[#10e56a]' : 'text-[#c6c6c7] hover:text-[#6fff91]'
                      }`}
                    >
                      <span
                        className={`material-symbols-outlined text-[18px] ${
                          track.isFavorite ? 'icon-filled' : ''
                        }`}
                      >
                        favorite
                      </span>
                    </button>

                    {activeQueueTab === 'up-next' && (
                      <button
                        type="button"
                        aria-label="Move track up in queue"
                        title="Drag or click to move up"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (idx > 0) onReorderUpNext(idx, idx - 1);
                        }}
                        className="w-10 h-10 flex items-center justify-center text-[#c6c6c7] hover:text-[#e4e1e7] cursor-grab active:cursor-grabbing"
                      >
                        <span className="material-symbols-outlined text-[20px]">drag_indicator</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Recommended Station */}
      <section className="px-4 lg:px-8 flex flex-col mb-5">
        <div className="bg-[#1f1f23] p-4 rounded-2xl flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-[10px] leading-[12px] font-bold text-[#c6c6c7] uppercase tracking-widest">
                Recommended Station
              </span>
              <span className="text-[14px] leading-[18px] text-[#e4e1e7] font-semibold mt-0.5">
                Synthwave Chillout Radio
              </span>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={autoplayEnabled}
              aria-label="Toggle autoplay station"
              onClick={onToggleAutoplay}
              className={`w-12 h-6 rounded-full p-0.5 transition-colors duration-200 relative flex items-center cursor-pointer ${
                autoplayEnabled ? 'bg-[#10e56a] justify-end' : 'bg-[#353439] justify-start'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-[#e4e1e7] shadow-sm transition-transform" />
            </button>
          </div>

          <div className="flex flex-col space-y-2 mt-1">
            {recommendedStationTracks.map((track) => (
              <div
                key={track.id}
                className="bg-[#1b1b1f] p-2 rounded-2xl flex items-center justify-between gap-2"
              >
                <button
                  type="button"
                  onClick={() => onPlayTrack(track.id)}
                  className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-[#0e0e12]">
                    <ResonanceImage
                      src={track.artworkUrl}
                      alt={track.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex flex-col">
                    <span className="text-[14px] text-[#e4e1e7] font-medium truncate">
                      {track.title}
                    </span>
                    <span className="text-[12px] text-[#c6c6c7] truncate tabular-nums">
                      {track.artist} · {formatTime(track.durationSeconds)}
                    </span>
                  </div>
                </button>
                <button
                  type="button"
                  aria-label={`Add ${track.title} to current queue`}
                  onClick={() => onAddToQueue(track.id)}
                  className="w-10 h-10 rounded-full bg-[#2a292e] flex items-center justify-center text-[#e4e1e7] hover:bg-[#10e56a] hover:text-[#006128] transition-colors active:scale-90 shrink-0 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">add</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom Action Bar */}
      <div className="px-4 lg:px-8 flex gap-2.5">
        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              onAddLocalAudioFile(file);
              e.target.value = '';
            }
          }}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex-1 py-3 px-4 rounded-full bg-[#2a292e] hover:bg-[#39393d] text-[#e4e1e7] text-[14px] font-bold flex items-center justify-center gap-2 active:scale-95 transition-transform cursor-pointer whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[20px]">add</span>
          <span>Add Audio File</span>
        </button>

        <button
          type="button"
          onClick={onShuffleQueue}
          className="flex-1 py-3 px-4 rounded-full bg-[#10e56a] text-[#006128] text-[14px] font-bold flex items-center justify-center gap-2 shadow-sm active:scale-95 transition-transform cursor-pointer whitespace-nowrap hover:brightness-105"
        >
          <span className="material-symbols-outlined text-[20px]">shuffle</span>
          <span>Shuffle Queue</span>
</button>
    </div>
   </div>

   <CreatePlaylistModal
     isOpen={savePlaylistOpen}
     onClose={() => setSavePlaylistOpen(false)}
     onCreate={onSaveQueueAsPlaylist}
     initialTrackIds={[
       ...upNextTracks.map((t) => t.id),
       ...(autoplayEnabled ? autoplayTracks.map((t) => t.id) : []),
     ]}
   />
  </React.Fragment>
 );
 };
