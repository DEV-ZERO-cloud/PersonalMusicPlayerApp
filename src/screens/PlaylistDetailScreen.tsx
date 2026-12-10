import React, { useState } from 'react';
import { UserPlaylist, Track } from '../types/music';
import { ResonanceImage } from '../components/ResonanceImage';
import { formatTime, formatTotalDuration } from '../utils/formatTime';

interface PlaylistDetailScreenProps {
  playlist: UserPlaylist;
  tracks: Track[];
  onClose: () => void;
  onPlayPlaylist: () => void;
  onEditPlaylist: () => void;
  onDeletePlaylist: () => void;
  onPlayTrack: (trackId: string) => void;
  onRemoveTrack: (trackId: string) => void;
  onReorderTracks: (fromIndex: number, toIndex: number) => void;
}

export const PlaylistDetailScreen: React.FC<PlaylistDetailScreenProps> = ({
  playlist,
  tracks,
  onClose,
  onPlayPlaylist,
  onEditPlaylist,
  onDeletePlaylist,
  onPlayTrack,
  onRemoveTrack,
  onReorderTracks,
}) => {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [editTitleValue, setEditTitleValue] = useState(playlist.title);
  const [editingDescription, setEditingDescription] = useState(false);
  const [editDescriptionValue, setEditDescriptionValue] = useState(playlist.description || '');

  const totalDuration = tracks.reduce((sum, t) => sum + t.durationSeconds, 0);

  const handleSaveTitle = () => {
    if (editTitleValue.trim() && editTitleValue.trim() !== playlist.title) {
      // The parent will handle the update via onEditPlaylist
      // We'll need to pass the new title somehow
    }
    setEditingTitle(false);
  };

  const handleSaveDescription = () => {
    setEditingDescription(false);
  };

  return (
    <div className="flex flex-col w-full max-w-3xl mx-auto text-[#e4e1e7] select-none pb-28">
      {/* Top Drag Handle */}
      <div className="w-full flex justify-center pt-2 pb-1">
        <div className="w-10 h-1 rounded-full bg-[#353439]" />
      </div>

      {/* Header */}
      <div className="px-4 lg:px-8 pt-2 pb-4 flex items-start justify-between gap-4">
        <div className="flex items-start gap-4 min-w-0 flex-1">
          <div className="relative w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-[#0e0e12]">
            {playlist.artworkUrl ? (
              <ResonanceImage
                src={playlist.artworkUrl}
                alt={`${playlist.title} playlist cover`}
                className="w-full h-full object-cover"
              />
            ) : tracks[0] ? (
              <ResonanceImage
                src={tracks[0].artworkUrl}
                alt={`${tracks[0].title} cover`}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#1f1f23] to-[#0e0e12]">
                <span className="material-symbols-outlined text-[#6fff91] text-[24px] icon-filled">queue_music</span>
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            {editingTitle ? (
              <input
                type="text"
                value={editTitleValue}
                onChange={(e) => setEditTitleValue(e.target.value)}
                onBlur={handleSaveTitle}
                onKeyDown={(e) => e.key === 'Enter' && handleSaveTitle()}
                className="w-full bg-transparent text-[#e4e1e7] font-display text-[20px] font-bold focus:outline-none focus:ring-1 focus:ring-[#10e56a] rounded px-1"
                autoFocus
              />
            ) : (
              <h2
                className="font-display text-[20px] font-bold text-[#e4e1e7] truncate cursor-pointer"
                onDoubleClick={() => setEditingTitle(true)}
              >
                {playlist.title}
              </h2>
            )}
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <span className="text-[12px] text-[#bacbb8] font-mono tabular-nums">
                {tracks.length} track{tracks.length !== 1 ? 's' : ''} · {formatTotalDuration(totalDuration)}
              </span>
              {playlist.description && (
                <>
                  <span className="text-[#353439]">·</span>
                  {editingDescription ? (
                    <textarea
                      value={editDescriptionValue}
                      onChange={(e) => setEditDescriptionValue(e.target.value)}
                      onBlur={handleSaveDescription}
                      onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSaveDescription())}
                      className="bg-transparent text-[#c6c6c7] text-[12px] resize-none focus:outline-none focus:ring-1 focus:ring-[#10e56a] rounded px-1 h-12 max-h-20"
                      placeholder="Add a description..."
                    />
                  ) : (
                    <span
                      className="text-[12px] text-[#c6c6c7] truncate cursor-pointer"
                      onDoubleClick={() => setEditingDescription(true)}
                    >
                      {playlist.description}
                    </span>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-[#2a292e] flex items-center justify-center text-[#e4e1e7] hover:bg-[#39393d] transition-all active:scale-90 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">keyboard_arrow_down</span>
          </button>
        </div>
      </div>

      {/* Action Bar */}
      <div className="px-4 lg:px-8 mb-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onPlayPlaylist}
          disabled={tracks.length === 0}
          className={`flex-1 min-w-[140px] py-3 px-4 rounded-full bg-[#10e56a] text-[#006128] text-[14px] font-bold flex items-center justify-center gap-2 shadow-sm active:scale-95 transition-transform cursor-pointer whitespace-nowrap ${tracks.length === 0 ? 'opacity-40 pointer-events-none' : ''}`}
        >
          <span className="material-symbols-outlined text-[20px] icon-filled">play_arrow</span>
          <span>Play Playlist</span>
        </button>

        <button
          type="button"
          onClick={onEditPlaylist}
          className="flex-1 min-w-[140px] py-3 px-4 rounded-full bg-[#2a292e] hover:bg-[#39393d] text-[#e4e1e7] text-[14px] font-bold flex items-center justify-center gap-2 active:scale-95 transition-transform cursor-pointer whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[20px]">edit</span>
          <span>Edit</span>
        </button>

        <button
          type="button"
          onClick={() => setConfirmDelete(true)}
          className="w-11 h-11 rounded-full bg-[#2a292e] hover:bg-[#93000a]/25 text-[#ffb4ab] flex items-center justify-center active:scale-95 transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]">delete</span>
        </button>
      </div>

      {/* Track List */}
      <section className="flex flex-col">
        <div className="px-4 lg:px-8 mb-2 flex items-center justify-between">
          <span className="text-[10px] leading-[12px] font-bold text-[#c6c6c7] tracking-widest uppercase">
            Tracks
          </span>
          {tracks.length > 1 && (
            <span className="text-[10px] leading-[12px] font-bold text-[#10e56a]">
              Drag to reorder
            </span>
          )}
        </div>

        <div className="flex flex-col space-y-1.5 px-4 lg:px-8">
          {tracks.length === 0 ? (
            <div className="p-6 bg-[#1b1b1f] rounded-2xl text-center flex flex-col items-center justify-center">
              <span className="material-symbols-outlined text-[#c6c6c7] text-[36px] mb-2">playlist_remove</span>
              <p className="text-[14px] text-[#e4e1e7] font-medium">Playlist is empty</p>
              <p className="text-[12px] text-[#c6c6c7] mt-1">Add tracks from Library or Now Playing</p>
            </div>
          ) : (
            tracks.map((track, idx) => {
              const isDragging = dragIndex === idx;
              const isDropTarget = dragOverIndex === idx && dragIndex !== null && dragIndex !== idx;
              return (
                <div
                  key={`${track.id}-${idx}`}
                  draggable
                  onDragStart={() => setDragIndex(idx)}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverIndex(idx);
                  }}
                  onDrop={() => {
                    if (dragIndex !== null && dragIndex !== idx) {
                      onReorderTracks(dragIndex, idx);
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
                      <div className="absolute bottom-1 right-1 px-1 py-0.2 bg-[#0e0e12]/90 rounded text-[9px] font-mono tabular-nums text-[#6fff91]">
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
                      aria-label="Remove from playlist"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveTrack(track.id);
                      }}
                      className="w-10 h-10 flex items-center justify-center text-[#ffb4ab] hover:bg-[#93000a]/20 rounded-full active:scale-90 transition-all cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]">remove_circle</span>
                    </button>

                    <button
                      type="button"
                      aria-label="Drag to reorder"
                      className="w-10 h-10 flex items-center justify-center text-[#c6c6c7] hover:text-[#e4e1e7] cursor-grab active:cursor-grabbing"
                    >
                      <span className="material-symbols-outlined text-[20px]">drag_indicator</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Delete Confirmation */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
          onClick={() => setConfirmDelete(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-[#1b1b1f] border border-white/10 p-6 shadow-2xl animate-slide-up"
          >
            <div className="text-center mb-5">
              <span className="material-symbols-outlined text-[#ffb4ab] text-[48px] mb-2 block">delete</span>
              <h3 className="font-display text-[20px] font-bold text-[#e4e1e7]">Delete Playlist?</h3>
              <p className="text-[14px] text-[#c6c6c7] mt-1">
                This will permanently delete <strong>"{playlist.title}"</strong> and its {tracks.length} track{tracks.length !== 1 ? 's' : ''}.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="flex-1 h-11 rounded-full bg-[#2a292e] text-[#e4e1e7] text-[14px] font-semibold hover:bg-[#353439] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeletePlaylist();
                  setConfirmDelete(false);
                  onClose();
                }}
                className="flex-1 h-11 rounded-full bg-[#ffb4ab] text-[#690005] text-[14px] font-bold hover:brightness-105 transition-colors cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};