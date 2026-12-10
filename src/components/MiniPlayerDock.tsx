import React from 'react';
import { Track } from '../types/music';
import { ResonanceImage } from './ResonanceImage';

interface MiniPlayerDockProps {
  track: Track;
  isPlaying: boolean;
  progressPercent: number;
  onTogglePlay: () => void;
  onToggleFavorite: (trackId: string) => void;
  onOpenPlayer: () => void;
  onOpenQueue: () => void;
}

export const MiniPlayerDock: React.FC<MiniPlayerDockProps> = ({
  track,
  isPlaying,
  progressPercent,
  onTogglePlay,
  onToggleFavorite,
  onOpenPlayer,
  onOpenQueue,
}) => {
  return (
    <aside
      aria-label="Mini audio player"
      className="fixed bottom-20 inset-x-4 lg:left-[272px] lg:right-6 lg:bottom-5 z-40 bg-[#2a292e]/95 backdrop-blur-xl rounded-2xl overflow-hidden shadow-2xl border border-white/10 transition-all max-w-5xl lg:mx-auto"
    >
      <div className="flex items-center justify-between px-4 py-2.5">
        <button
          type="button"
          onClick={onOpenPlayer}
          className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer group"
        >
          <div className="relative w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-[#0e0e12] shadow-sm">
            <ResonanceImage
              src={track.artworkUrl}
              alt={`${track.title} album artwork`}
              className="w-full h-full object-cover"
            />
            <span className="absolute inset-0 bg-[#0e0e12]/15 group-hover:bg-transparent transition-colors" />
          </div>
          <div className="flex flex-col min-w-0 pr-2">
            <span className="text-[12px] leading-[16px] tracking-[0.02em] text-[#6fff91] font-semibold truncate">
              {track.title}
            </span>
            <span className="text-[12px] leading-[16px] text-[#c6c6c7] truncate mt-0.5">
              {track.artist} · {track.album}
            </span>
          </div>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenQueue}
            aria-label="Open queue"
            className="hidden sm:flex w-10 h-10 items-center justify-center text-[#c6c6c7] hover:text-[#e4e1e7] transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">queue_music</span>
          </button>

          <button
            type="button"
            aria-label={track.isFavorite ? 'Remove from favorites' : 'Favorite track'}
            onClick={() => onToggleFavorite(track.id)}
            className={`w-10 h-10 flex items-center justify-center transition-colors active:scale-90 cursor-pointer ${
              track.isFavorite ? 'text-[#10e56a]' : 'text-[#c6c6c7] hover:text-[#6fff91]'
            }`}
          >
            <span
              className={`material-symbols-outlined text-[20px] ${
                track.isFavorite ? 'icon-filled' : ''
              }`}
            >
              favorite
            </span>
          </button>

          <button
            type="button"
            aria-label={isPlaying ? 'Pause' : 'Play'}
            onClick={onTogglePlay}
            className="w-10 h-10 rounded-full bg-[#e4e1e7] text-[#131317] flex items-center justify-center active:scale-95 transition-transform cursor-pointer hover:bg-white"
          >
            <span className="material-symbols-outlined text-[22px] icon-filled">
              {isPlaying ? 'pause' : 'play_arrow'}
            </span>
          </button>
        </div>
      </div>

      <div className="w-full h-1 bg-[#0e0e12] overflow-hidden">
        <div
          className="h-full bg-[#10e56a] transition-all duration-300"
          style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
        />
      </div>
    </aside>
  );
};
