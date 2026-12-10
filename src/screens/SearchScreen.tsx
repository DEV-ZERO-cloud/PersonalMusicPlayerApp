import React, { useMemo, useState } from 'react';
import { CURATED_MIXES } from '../data/catalog';
import { CuratedMix, Track } from '../types/music';
import { formatTime } from '../utils/formatTime';
import { ResonanceImage } from '../components/ResonanceImage';

interface SearchScreenProps {
  tracks: Track[];
  currentTrackId: string;
  isPlaying: boolean;
  onPlayTrack: (trackId: string, context?: string) => void;
  onPlayMix: (mix: CuratedMix) => void;
  onAddToQueue: (trackId: string) => void;
  onEditTrack: (trackId: string) => void;
}

const GENRE_CARDS = [
  { name: 'Minimal', subtitle: 'Kiasmos, Rival Consoles', accent: 'from-[#005321]/70 to-[#1f1f23]' },
  { name: 'Ambient', subtitle: 'Tycho, Brian Eno', accent: 'from-[#1f3b4d]/80 to-[#1f1f23]' },
  { name: 'Synthwave', subtitle: 'HOME, Kavinsky, Gunship', accent: 'from-[#4e2600]/75 to-[#1f1f23]' },
  { name: 'Electronica', subtitle: 'Jon Hopkins, Kelly Lee Owens', accent: 'from-[#2f3131] to-[#1b1b1f]' },
  { name: 'UK Bass', subtitle: 'Overmono, Joy Orbison', accent: 'from-[#3c4a3c]/80 to-[#1f1f23]' },
  { name: 'Modern Classical', subtitle: 'Max Richter, Ólafur Arnalds', accent: 'from-[#353439] to-[#1b1b1f]' },
];

export const SearchScreen: React.FC<SearchScreenProps> = ({
  tracks,
  currentTrackId,
  isPlaying,
  onPlayTrack,
  onPlayMix,
  onAddToQueue,
  onEditTrack,
}) => {
  const [query, setQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);

  const filteredTracks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tracks.filter((t) => {
      const matchesGenre = !selectedGenre || t.genre.toLowerCase() === selectedGenre.toLowerCase();
      if (!matchesGenre) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.artist.toLowerCase().includes(q) ||
        t.album.toLowerCase().includes(q) ||
        t.genre.toLowerCase().includes(q) ||
        t.moodTags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [tracks, query, selectedGenre]);

  const matchingMixes = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return CURATED_MIXES.filter(
      (m) => m.title.toLowerCase().includes(q) || m.subtitle.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="flex flex-col w-full max-w-6xl mx-auto px-4 lg:px-8 pt-4 pb-36 lg:pb-28">
      {/* Search Input */}
      <div className="relative flex items-center mb-6">
        <span className="material-symbols-outlined text-[20px] text-[#bacbb8] absolute left-4 pointer-events-none">
          search
        </span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search tracks, artists, albums, or moods..."
          aria-label="Search Resonance catalog"
          className="w-full h-12 bg-[#1f1f23] rounded-2xl pl-12 pr-10 text-[15px] text-[#e4e1e7] placeholder:text-[#859583] focus:outline-none focus:bg-[#2a292e] focus:ring-1 focus:ring-[#10e56a]/60 transition-colors"
        />
        {(query || selectedGenre) && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setQuery('');
              setSelectedGenre(null);
            }}
            className="absolute right-3 text-[#bacbb8] hover:text-[#e4e1e7] cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        )}
      </div>

      {/* Browse Genres */}
      {!query && (
        <section className="mb-7">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-[18px] font-bold text-[#e4e1e7]">Browse Soundscapes</h2>
            {selectedGenre && (
              <button
                type="button"
                onClick={() => setSelectedGenre(null)}
                className="text-[12px] font-semibold text-[#6fff91] cursor-pointer"
              >
                All Genres
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {GENRE_CARDS.map((card) => {
              const active = selectedGenre === card.name;
              return (
                <button
                  key={card.name}
                  type="button"
                  onClick={() => setSelectedGenre(active ? null : card.name)}
                  className={`p-4 rounded-2xl bg-gradient-to-br ${card.accent} text-left transition-all active:scale-[0.98] cursor-pointer border ${
                    active ? 'border-[#10e56a]' : 'border-white/5 hover:border-white/15'
                  }`}
                >
                  <span className="font-display text-[15px] font-bold text-[#e4e1e7] block">
                    {card.name}
                  </span>
                  <span className="text-[12px] text-[#bacbb8] truncate block mt-1">
                    {card.subtitle}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Matching Mixes */}
      {matchingMixes.length > 0 && (
        <section className="mb-6">
          <h3 className="font-display text-[16px] font-bold text-[#e4e1e7] mb-3">
            Curated Mixes
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {matchingMixes.map((mix) => (
              <button
                key={mix.id}
                type="button"
                onClick={() => onPlayMix(mix)}
                className="flex items-center gap-3 p-2.5 rounded-2xl bg-[#1f1f23] hover:bg-[#2a292e] text-left cursor-pointer"
              >
                <ResonanceImage
                  src={mix.artworkUrl}
                  alt={mix.title}
                  className="w-11 h-11 rounded-xl object-cover shrink-0"
                />
                <div className="min-w-0">
                  <span className="text-[13px] font-semibold text-[#e4e1e7] truncate block">
                    {mix.title}
                  </span>
                  <span className="text-[11px] text-[#c6c6c7] truncate block">{mix.subtitle}</span>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Matching Tracks */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display text-[16px] font-bold text-[#e4e1e7]">
            {selectedGenre ? `${selectedGenre} Tracks` : query ? 'Search Results' : 'All Lossless Tracks'}
          </h3>
          <span className="text-[12px] text-[#bacbb8] font-mono tabular-nums">
            {filteredTracks.length} results
          </span>
        </div>

        {filteredTracks.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[#1b1b1f] text-center">
            <span className="material-symbols-outlined text-[36px] text-[#859583] mb-2">
              search_off
            </span>
            <p className="text-[14px] text-[#e4e1e7] font-semibold">No matching tracks found</p>
            <p className="text-[12px] text-[#bacbb8] mt-1">
              Try searching another artist, genre, or mood tag.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {filteredTracks.map((track) => {
              const isCurrent = track.id === currentTrackId;
              return (
                <div
                  key={track.id}
                  onClick={() => onPlayTrack(track.id, 'Search')}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onPlayTrack(track.id, 'Search');
                    }
                  }}
                  className="flex items-center justify-between p-2.5 rounded-2xl bg-[#1b1b1f] hover:bg-[#2a292e] transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <ResonanceImage
                      src={track.artworkUrl}
                      alt={track.title}
                      className="w-12 h-12 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0 flex flex-col">
                      <span
                        className={`text-[14px] font-semibold truncate ${
                          isCurrent ? 'text-[#6fff91]' : 'text-[#e4e1e7]'
                        }`}
                      >
                        {track.title}
                      </span>
                      <span className="text-[12px] text-[#c6c6c7] truncate tabular-nums">
                        {track.artist} · {track.genre} · {formatTime(track.durationSeconds)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      aria-label={`Edit ${track.title} metadata`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditTrack(track.id);
                      }}
                      className="w-10 h-10 rounded-full flex items-center justify-center text-[#c6c6c7] hover:text-[#e4e1e7] cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]">edit</span>
                    </button>
                    <button
                      type="button"
                      aria-label={`Add ${track.title} to queue`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddToQueue(track.id);
                      }}
                      className="w-10 h-10 rounded-full flex items-center justify-center text-[#c6c6c7] hover:text-[#6fff91] cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[20px]">add_circle</span>
                    </button>
                    <button
                      type="button"
                      aria-label={isCurrent && isPlaying ? 'Pause' : 'Play'}
                      onClick={(e) => {
                        e.stopPropagation();
                        onPlayTrack(track.id, 'Search');
                      }}
                      className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                        isCurrent && isPlaying
                          ? 'bg-[#10e56a] text-[#006128]'
                          : 'bg-[#2a292e] text-[#e4e1e7] group-hover:bg-[#10e56a] group-hover:text-[#006128]'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[20px] icon-filled">
                        {isCurrent && isPlaying ? 'pause' : 'play_arrow'}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
