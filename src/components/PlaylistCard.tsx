import React from 'react';
import { UserPlaylist, Track } from '../types/music';
import { ResonanceImage } from './ResonanceImage';
import { formatTotalDuration } from '../utils/formatTime';

interface PlaylistCardProps {
  playlist: UserPlaylist;
  tracks: Track[];
  onPlay: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  className?: string;
}

export const PlaylistCard: React.FC<PlaylistCardProps> = ({
  playlist,
  tracks,
  onPlay,
  onEdit,
  onDelete,
  className = '',
}) => {
  const totalDuration = tracks.reduce((sum, t) => sum + t.durationSeconds, 0);
  const trackCount = tracks.length;
  const firstTrack = tracks[0];

  return (
    <button
      type="button"
      onClick={onPlay}
      className={`group relative flex flex-col bg-[#1b1b1f] hover:bg-[#2a292e] p-3 rounded-2xl transition-colors cursor-pointer ${className}`}
    >
      <div className="relative aspect-square rounded-xl overflow-hidden mb-2.5 bg-[#0e0e12]">
        {playlist.artworkUrl ? (
          <ResonanceImage
            src={playlist.artworkUrl}
            alt={`${playlist.title} playlist cover`}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : firstTrack ? (
          <ResonanceImage
            src={firstTrack.artworkUrl}
            alt={`${firstTrack.title} cover`}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#1f1f23] to-[#0e0e12]">
            <span className="material-symbols-outlined text-[#6fff91] text-[32px] icon-filled">queue_music</span>
          </div>
        )}
        <div className="absolute bottom-2 right-2 w-9 h-9 rounded-full bg-[#10e56a] text-[#003915] flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all">
          <span className="material-symbols-outlined text-[20px] icon-filled">play_arrow</span>
        </div>
      </div>
      <span className="text-[14px] leading-[18px] font-bold text-[#e4e1e7] truncate w-full">{playlist.title}</span>
      <span className="text-[12px] leading-[16px] text-[#c6c6c7] truncate w-full mt-0.5">
        {trackCount} track{trackCount !== 1 ? 's' : ''} · {formatTotalDuration(totalDuration)}
      </span>
      {(onEdit || onDelete) && (
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
          {onEdit && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onEdit(); }}
              className="w-8 h-8 rounded-full bg-[#1f1f23]/90 backdrop-blur-md text-[#c6c6c7] hover:text-[#e4e1e7] flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Edit playlist"
            >
              <span className="material-symbols-outlined text-[18px]">edit</span>
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onDelete(); }}
              className="w-8 h-8 rounded-full bg-[#1f1f23]/90 backdrop-blur-md text-[#ffb4ab] hover:text-[#ff6b6b] flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Delete playlist"
            >
              <span className="material-symbols-outlined text-[18px]">delete</span>
            </button>
          )}
        </div>
      )}
    </button>
  );
};