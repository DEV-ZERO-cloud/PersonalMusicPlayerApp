import React, { useRef, useState } from 'react';
import { ResonanceImage } from './ResonanceImage';

interface CreatePlaylistModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (title: string, description?: string, artworkUrl?: string) => void;
  initialTrackIds?: string[];
}

export const CreatePlaylistModal: React.FC<CreatePlaylistModalProps> = ({
  isOpen,
  onClose,
  onCreate,
  initialTrackIds = [],
}) => {
  const artInputRef = useRef<HTMLInputElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [artworkUrl, setArtworkUrl] = useState<string | undefined>(undefined);
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setIsSaving(true);
    onCreate(title.trim(), description.trim() || undefined, artworkUrl);
    setIsSaving(false);
    onClose();
    setTitle('');
    setDescription('');
    setArtworkUrl(undefined);
  };

  const handleReplaceArt = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setArtworkUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl bg-[#1b1b1f] border border-white/10 p-6 shadow-2xl animate-slide-up"
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display text-[20px] font-bold text-[#e4e1e7]">Create Playlist</h2>
          <button
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-[#2a292e] flex items-center justify-center text-[#c6c6c7] hover:text-[#e4e1e7] cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {/* Artwork Preview & Replace */}
          <div className="flex flex-col items-center">
            <input
              ref={artInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  handleReplaceArt(file);
                  e.target.value = '';
                }
              }}
            />
            <div className="relative w-36 h-36 rounded-xl overflow-hidden bg-[#1b1b1f] shadow-xl group">
              {artworkUrl ? (
                <ResonanceImage
                  src={artworkUrl}
                  alt="Playlist cover preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#1f1f23] via-[#131317] to-[#005321]/50 text-[#6fff91]">
                  <span className="material-symbols-outlined text-[32px] icon-filled">queue_music</span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0e0e12]/90 via-[#0e0e12]/20 to-transparent flex flex-col justify-end p-2.5">
                <button
                  type="button"
                  onClick={() => artInputRef.current?.click()}
                  className="flex-1 py-1.5 px-2.5 bg-[#39393d]/90 backdrop-blur-md text-[#e4e1e7] rounded-full flex items-center justify-center gap-1 hover:bg-[#39393d] active:scale-95 transition-all cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">{artworkUrl ? 'edit' : 'photo_camera'}</span>
                  <span className="text-[10px] font-bold">{artworkUrl ? 'Replace' : 'Add Artwork'}</span>
                </button>
              </div>
            </div>
            <div className="mt-2 text-center">
              <span className="material-symbols-outlined text-[14px] text-[#859583]">info</span>
              <span className="text-[12px] text-[#bacbb8] ml-1">Recommended 1400×1400px · PNG or JPG</span>
            </div>
          </div>

          {/* Title Input */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="playlist-title" className="text-[10px] font-bold uppercase tracking-wide text-[#bacbb8]">
              Playlist Title
            </label>
            <div className="relative flex items-center">
              <input
                ref={titleInputRef}
                id="playlist-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="My Awesome Playlist"
                className="w-full h-12 bg-[#1f1f23] rounded-2xl pl-4 pr-10 text-[#e4e1e7] text-[16px] font-medium focus:outline-none focus:bg-[#2a292e] focus:ring-1 focus:ring-[#10e56a]/50 transition-colors"
                maxLength={100}
                autoFocus
              />
              {title.length > 0 && (
                <button
                  type="button"
                  aria-label="Clear title"
                  onClick={() => setTitle('')}
                  className="absolute right-3 text-[#bacbb8] hover:text-[#e4e1e7] cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">cancel</span>
                </button>
              )}
            </div>
          </div>

          {/* Description Input */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="playlist-description" className="text-[10px] font-bold uppercase tracking-wide text-[#bacbb8]">
              Description (optional)
            </label>
            <textarea
              id="playlist-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What's this playlist about?"
              rows={3}
              className="w-full h-24 bg-[#1f1f23] rounded-2xl p-4 text-[#e4e1e7] text-[14px] resize-none focus:outline-none focus:bg-[#2a292e] focus:ring-1 focus:ring-[#10e56a]/50 transition-colors placeholder:text-[#859583]"
              maxLength={500}
            />
          </div>

          {/* Track Count Hint */}
          {initialTrackIds.length > 0 && (
            <div className="p-3 rounded-xl bg-[#10e56a]/10 border border-[#10e56a]/20 flex items-center gap-2 text-[#6fff91]">
              <span className="material-symbols-outlined text-[18px]">playlist_add</span>
              <span className="text-[13px] font-medium">
                {initialTrackIds.length} track{initialTrackIds.length !== 1 ? 's' : ''} will be added
              </span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-11 rounded-full bg-[#2a292e] hover:bg-[#353439] text-[#e4e1e7] text-[14px] font-semibold transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!title.trim() || isSaving}
              className={`flex-1 h-11 rounded-full flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all cursor-pointer text-[14px] font-bold ${
                title.trim() && !isSaving
                  ? 'bg-[#6fff91] text-[#003915] hover:brightness-105'
                  : 'bg-[#353439] text-[#859583] cursor-not-allowed'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">{isSaving ? 'hourglass_empty' : 'check'}</span>
              <span>{isSaving ? 'Creating...' : 'Create Playlist'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};