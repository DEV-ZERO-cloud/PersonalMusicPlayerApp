import React, { useRef, useState } from 'react';
import { Track } from '../types/music';
import { ResonanceImage } from '../components/ResonanceImage';

interface EditTrackScreenProps {
  track: Track;
  onCancel: () => void;
  onSave: (updated: Track) => void;
  onRemoveTrack: (trackId: string) => void;
}

const GENRE_OPTIONS = [
  'Minimal',
  'Ambient',
  'Synthwave',
  'Electronica',
  'Electro House',
  'UK Bass',
  'Modern Classical',
];

export const EditTrackScreen: React.FC<EditTrackScreenProps> = ({
  track,
  onCancel,
  onSave,
  onRemoveTrack,
}) => {
  const artInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState(track.title);
  const [artist, setArtist] = useState(track.artist);
  const [album, setAlbum] = useState(track.album);
  const [year, setYear] = useState(String(track.year));
  const [trackNumber, setTrackNumber] = useState(String(track.trackNumber));
  const [bpm, setBpm] = useState(String(track.bpm));
  const [genre, setGenre] = useState(track.genre);
  const [moodTags, setMoodTags] = useState<string[]>(track.moodTags);
  const [newTag, setNewTag] = useState('');
  const [artworkUrl, setArtworkUrl] = useState(track.artworkUrl);
  const [explicit, setExplicit] = useState(track.explicit);
  const [masteredForResonance, setMasteredForResonance] = useState(track.masteredForResonance);
  const [isSavedBanner, setIsSavedBanner] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);

  const handleSave = () => {
    const updated: Track = {
      ...track,
      title: title.trim() || track.title,
      artist: artist.trim() || track.artist,
      album: album.trim() || track.album,
      year: Number.parseInt(year, 10) || track.year,
      trackNumber: Number.parseInt(trackNumber, 10) || track.trackNumber,
      bpm: Number.parseInt(bpm, 10) || track.bpm,
      genre,
      moodTags,
      artworkUrl,
      explicit,
      masteredForResonance,
    };
    onSave(updated);
    setIsSavedBanner(true);
    setTimeout(() => {
      setIsSavedBanner(false);
    }, 1500);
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

  const handleAddCoArtist = () => {
    if (!artist.includes(',')) {
      setArtist((prev) => `${prev}, Guest Artist`);
    } else {
      setArtist((prev) => `${prev}, Co-Producer`);
    }
  };

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newTag.trim();
    if (cleaned && !moodTags.includes(cleaned)) {
      setMoodTags((prev) => [...prev, cleaned]);
      setNewTag('');
    }
  };

  return (
    <div className="flex flex-col w-full max-w-2xl mx-auto text-[#e4e1e7] pb-28">
      {/* Top Action Header */}
      <div className="px-4 lg:px-8 pt-2 pb-4 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onCancel}
            className="h-10 px-2 -ml-2 rounded-full flex items-center justify-center text-[#bacbb8] hover:text-[#e4e1e7] transition-colors cursor-pointer"
          >
            <span className="text-[14px] font-medium">Cancel</span>
          </button>

          <div className="flex items-center gap-1.5 px-3 py-1 bg-[#1f1f23] rounded-full">
            <span className="material-symbols-outlined text-[16px] text-[#6fff91] icon-filled">
              graphic_eq
            </span>
          </div>

          <button
            type="button"
            onClick={handleSave}
            className={`h-9 px-4 rounded-full flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all cursor-pointer ${
              isSavedBanner
                ? 'bg-[#10e56a] text-[#006128]'
                : 'bg-[#6fff91] text-[#003915] hover:brightness-105'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">
              {isSavedBanner ? 'done_all' : 'check'}
            </span>
            <span className="text-[14px] font-bold">{isSavedBanner ? 'Saved' : 'Save'}</span>
          </button>
        </div>

        <h2 className="font-display text-[24px] leading-[30px] tracking-[-0.02em] font-bold text-[#e4e1e7]">
          Edit Track Info
        </h2>
      </div>

      {/* Artwork Preview & Replace */}
      <div className="px-4 lg:px-8 flex flex-col items-center pb-6">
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
        <div className="relative w-48 h-48 rounded-2xl overflow-hidden bg-[#1b1b1f] shadow-xl group">
          <ResonanceImage
            src={artworkUrl}
            alt={`${title} album cover`}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0e0e12]/90 via-[#0e0e12]/20 to-transparent flex flex-col justify-end p-2.5">
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => artInputRef.current?.click()}
                className="flex-1 py-1.5 px-2.5 bg-[#39393d]/90 backdrop-blur-md text-[#e4e1e7] rounded-full flex items-center justify-center gap-1 hover:bg-[#39393d] active:scale-95 transition-all cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">photo_camera</span>
                <span className="text-[10px] font-bold">Replace</span>
              </button>
              <button
                type="button"
                title="Restore original artwork"
                aria-label="Restore original artwork"
                onClick={() => setArtworkUrl(track.originalArtworkUrl)}
                className="w-8 h-8 bg-[#2a292e]/90 backdrop-blur-md text-[#bacbb8] rounded-full flex items-center justify-center hover:text-[#e4e1e7] active:scale-95 transition-all cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">history</span>
              </button>
            </div>
          </div>
        </div>

        <div className="mt-2.5 flex items-center gap-1.5 text-center">
          <span className="material-symbols-outlined text-[14px] text-[#859583]">info</span>
          <span className="text-[12px] text-[#bacbb8]">
            Recommended 1400×1400px · PNG or JPG
          </span>
        </div>
      </div>

      {/* Form Sections */}
      <div className="px-4 lg:px-8 flex flex-col gap-6 pb-8">
        {/* Metadata Details */}
        <section className="flex flex-col gap-4 bg-[#1b1b1f] p-4 rounded-2xl">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-bold uppercase tracking-wider text-[#6fff91]">
              Metadata Details
            </span>
            <span className="text-[10px] font-bold text-[#bacbb8] font-mono">ID3v2.4</span>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="track-title"
              className="text-[10px] font-bold uppercase tracking-wide text-[#bacbb8]"
            >
              Track Title
            </label>
            <div className="relative flex items-center">
              <input
                id="track-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full h-12 bg-[#1f1f23] rounded-2xl pl-4 pr-10 text-[#e4e1e7] text-[16px] font-medium focus:outline-none focus:bg-[#2a292e] focus:ring-1 focus:ring-[#10e56a]/50 transition-colors"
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

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="artist-name"
                className="text-[10px] font-bold uppercase tracking-wide text-[#bacbb8]"
              >
                Artist(s)
              </label>
              <button
                type="button"
                onClick={handleAddCoArtist}
                className="text-[#6fff91] text-[10px] font-bold flex items-center gap-0.5 hover:underline cursor-pointer"
              >
                <span className="material-symbols-outlined text-[14px]">add</span>
                Add Co-Artist
              </button>
            </div>
            <input
              id="artist-name"
              type="text"
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
              className="w-full h-12 bg-[#1f1f23] rounded-2xl px-4 text-[#e4e1e7] text-[16px] font-medium focus:outline-none focus:bg-[#2a292e] focus:ring-1 focus:ring-[#10e56a]/50 transition-colors"
            />
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="album-name"
                className="text-[10px] font-bold uppercase tracking-wide text-[#bacbb8]"
              >
                Album
              </label>
              <input
                id="album-name"
                type="text"
                value={album}
                onChange={(e) => setAlbum(e.target.value)}
                className="w-full h-11 bg-[#1f1f23] rounded-2xl px-3.5 text-[#e4e1e7] text-[14px] focus:outline-none focus:bg-[#2a292e] transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="release-year"
                className="text-[10px] font-bold uppercase tracking-wide text-[#bacbb8]"
              >
                Release Year
              </label>
              <input
                id="release-year"
                type="number"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full h-11 bg-[#1f1f23] rounded-2xl px-3.5 text-[#e4e1e7] text-[14px] font-mono tabular-nums focus:outline-none focus:bg-[#2a292e] transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="track-num"
                className="text-[10px] font-bold uppercase tracking-wide text-[#bacbb8]"
              >
                Track #
              </label>
              <input
                id="track-num"
                type="number"
                min={1}
                value={trackNumber}
                onChange={(e) => setTrackNumber(e.target.value)}
                className="w-full h-11 bg-[#1f1f23] rounded-2xl px-3.5 text-[#e4e1e7] text-[14px] font-mono tabular-nums focus:outline-none focus:bg-[#2a292e] transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="track-bpm"
                className="text-[10px] font-bold uppercase tracking-wide text-[#bacbb8]"
              >
                Tempo (BPM)
              </label>
              <input
                id="track-bpm"
                type="number"
                min={40}
                max={240}
                value={bpm}
                onChange={(e) => setBpm(e.target.value)}
                className="w-full h-11 bg-[#1f1f23] rounded-2xl px-3.5 text-[#e4e1e7] text-[14px] font-mono tabular-nums focus:outline-none focus:bg-[#2a292e] transition-colors"
              />
            </div>
          </div>
        </section>

        {/* Genre & Mood Section */}
        <section className="flex flex-col gap-4 bg-[#1b1b1f] p-4 rounded-2xl">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-bold uppercase tracking-wider text-[#6fff91]">
              Genre &amp; Acoustic Tags
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wide text-[#bacbb8]">
              Primary Genre
            </span>
            <div className="flex flex-wrap gap-2">
              {GENRE_OPTIONS.map((option) => {
                const isSelected = genre === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setGenre(option)}
                    className={`px-3 py-1.5 rounded-full text-[12px] font-semibold active:scale-95 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#e4e1e7] text-[#131317]'
                        : 'bg-[#1f1f23] text-[#bacbb8] hover:text-[#e4e1e7]'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-2 mt-1">
            <span className="text-[10px] font-bold uppercase tracking-wide text-[#bacbb8]">
              Mood Keywords
            </span>
            <div className="flex flex-wrap gap-2">
              {moodTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setMoodTags((prev) => prev.filter((t) => t !== tag))}
                  className="px-3 py-1 rounded-full bg-[#2a292e] flex items-center gap-1.5 text-[12px] text-[#e4e1e7] hover:bg-[#353439] cursor-pointer"
                  title="Click to remove tag"
                >
                  <span>{tag}</span>
                  <span className="material-symbols-outlined text-[14px] text-[#bacbb8]">close</span>
                </button>
              ))}
            </div>
            <form onSubmit={handleAddTag} className="flex gap-2 mt-1">
              <input
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                placeholder="Add mood tag..."
                className="flex-1 h-10 bg-[#1f1f23] rounded-xl px-3 text-[13px] text-[#e4e1e7] placeholder:text-[#859583] focus:outline-none focus:bg-[#2a292e]"
              />
              <button
                type="submit"
                className="px-4 h-10 rounded-xl bg-[#2a292e] text-[#6fff91] text-[12px] font-semibold hover:bg-[#353439] cursor-pointer"
              >
                Add
              </button>
            </form>
          </div>
        </section>

        {/* Audio Flags */}
        <section className="flex flex-col gap-2.5 bg-[#1b1b1f] p-4 rounded-2xl">
          <div className="flex items-center justify-between p-2.5 bg-[#1f1f23] rounded-2xl">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#353439] flex items-center justify-center text-[#c6c6c7]">
                <span className="material-symbols-outlined text-[18px]">explicit</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[14px] font-semibold text-[#e4e1e7]">Explicit Content</span>
                <span className="text-[12px] text-[#bacbb8]">Flag lyrics for content filters</span>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={explicit}
              aria-label="Toggle explicit content"
              onClick={() => setExplicit((v) => !v)}
              className={`w-12 h-6 rounded-full p-0.5 transition-colors duration-200 relative flex items-center cursor-pointer ${
                explicit ? 'bg-[#6fff91] justify-end' : 'bg-[#353439] justify-start'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full transition-transform duration-200 ${
                  explicit ? 'bg-[#003915]' : 'bg-[#859583]'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between p-2.5 bg-[#1f1f23] rounded-2xl">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#353439] flex items-center justify-center text-[#6fff91]">
                <span className="material-symbols-outlined text-[18px] icon-filled">graphic_eq</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[14px] font-semibold text-[#e4e1e7]">
                  Mastered for Resonance
                </span>
                <span className="text-[12px] text-[#bacbb8]">{track.losslessSpec}</span>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={masteredForResonance}
              aria-label="Toggle Mastered for Resonance"
              onClick={() => setMasteredForResonance((v) => !v)}
              className={`w-12 h-6 rounded-full p-0.5 transition-colors duration-200 relative flex items-center cursor-pointer ${
                masteredForResonance ? 'bg-[#6fff91] justify-end' : 'bg-[#353439] justify-start'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full transition-transform duration-200 ${
                  masteredForResonance ? 'bg-[#003915]' : 'bg-[#859583]'
                }`}
              />
            </button>
          </div>
        </section>

        {/* Danger Zone */}
        <section className="flex flex-col gap-2 pt-1">
          {!confirmRemove ? (
            <button
              type="button"
              onClick={() => setConfirmRemove(true)}
              className="w-full h-11 text-[#ffb4ab] hover:bg-[#93000a]/25 rounded-full flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">delete</span>
              <span className="text-[14px] font-medium">Remove File from Library</span>
            </button>
          ) : (
            <div className="p-3.5 rounded-2xl bg-[#93000a]/25 border border-[#ffb4ab]/30 flex items-center justify-between gap-3">
              <span className="text-[13px] text-[#ffdad6]">Remove this track from library?</span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setConfirmRemove(false)}
                  className="px-3 py-1.5 rounded-full bg-[#2a292e] text-[#e4e1e7] text-[12px] font-semibold cursor-pointer"
                >
                  Keep
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveTrack(track.id)}
                  className="px-3 py-1.5 rounded-full bg-[#ffb4ab] text-[#690005] text-[12px] font-bold cursor-pointer"
                >
                  Remove
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
