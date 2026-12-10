import React, { useRef, useState } from 'react';
import { CURATED_MIXES, MOOD_FILTERS } from '../data/catalog';
import { CuratedMix, MoodFilter, Track, UserPlaylist } from '../types/music';
import { ResonanceImage } from '../components/ResonanceImage';
import { PlaylistGrid } from '../components/PlaylistGrid';

interface HomeScreenProps {
  tracks: Track[];
  activeMood: MoodFilter;
  onSelectMood: (mood: MoodFilter) => void;
  onPlayMix: (mix: CuratedMix) => void;
  onPlayTrack: (trackId: string, context?: string) => void;
  onAddToQueue: (trackId: string) => void;
  onOpenHistory: () => void;
  onOpenSearch: () => void;
  currentTrackId: string;
  isPlaying: boolean;
  playlists: UserPlaylist[];
  onPlayPlaylist: (playlist: UserPlaylist) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  tracks,
  activeMood,
  onSelectMood,
  onPlayMix,
  onPlayTrack,
  onAddToQueue,
  onOpenHistory,
  onOpenSearch,
  currentTrackId,
  isPlaying,
  playlists,
  onPlayPlaylist,
}) => {
  const madeForYouRef = useRef<HTMLDivElement>(null);
  const [showAllReleases, setShowAllReleases] = useState(false);

  const jumpBackInMixes = CURATED_MIXES.filter(
    (m) => m.section === 'jump-back-in' && (activeMood === 'All' || m.moods.includes(activeMood))
  );
  const userPlaylists = playlists.filter((p) => p.trackIds.length > 0);
  const madeForYouMixes = CURATED_MIXES.filter(
    (m) => m.section === 'made-for-you' && (activeMood === 'All' || m.moods.includes(activeMood))
  );
  const heavyRotationMixes = CURATED_MIXES.filter(
    (m) => m.section === 'heavy-rotation' && (activeMood === 'All' || m.moods.includes(activeMood))
  );

  const newReleases = tracks.filter((t) => {
    const isRelease = ['epitaph-remix', 'infinite-prism-lp', 'singularity-redux', 'solaris', 'digital-mirage'].includes(
      t.id
    );
    if (!isRelease && !showAllReleases) return false;
    return activeMood === 'All' || t.moods.includes(activeMood);
  });

  const visibleReleases = showAllReleases ? newReleases : newReleases.slice(0, 3);

  const handleScrollMadeForYou = () => {
    if (madeForYouRef.current) {
      madeForYouRef.current.scrollBy({ left: 260, behavior: 'smooth' });
    }
  };

  return (
    <div className="flex flex-col w-full pb-36 lg:pb-28 max-w-6xl mx-auto">
      {/* Mood / Activity Filter Bar */}
      <section className="w-full px-4 lg:px-8 pt-4 pb-1 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-2 whitespace-nowrap">
          {MOOD_FILTERS.map((mood) => {
            const isActive = activeMood === mood;
            return (
              <button
                key={mood}
                type="button"
                onClick={() => onSelectMood(mood)}
                className={`px-4 py-2 rounded-full text-[12px] leading-[16px] tracking-[0.02em] font-semibold transition-all active:scale-95 shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#10e56a] text-[#003915] shadow-sm'
                    : 'bg-[#2a292e] text-[#e4e1e7] hover:bg-[#353439]'
                }`}
              >
                {mood}
              </button>
            );
          })}
        </div>
      </section>

      {/* Jump Back In Grid */}
      <section className="w-full px-4 lg:px-8 mt-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-[18px] leading-[24px] tracking-[-0.015em] font-bold text-[#e4e1e7]">
            Jump Back In
          </h2>
          <button
            type="button"
            onClick={onOpenHistory}
            className="text-[12px] leading-[16px] tracking-[0.02em] font-semibold text-[#c6c6c7] hover:text-[#6fff91] transition-colors cursor-pointer py-1 px-2 -mr-2"
          >
            History
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 lg:gap-3.5">
          {/* User Playlists */}
          {userPlaylists.slice(0, 3).map((playlist) => {
            const firstTrackId = playlist.trackIds[0];
            const isPlaylistActive = firstTrackId === currentTrackId && isPlaying;
            return (
              <div
                key={playlist.id}
                onClick={() => onPlayPlaylist(playlist)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onPlayPlaylist(playlist);
                  }
                }}
                className="group relative flex items-center bg-[#2a292e] rounded-xl overflow-hidden cursor-pointer active:scale-[0.98] transition-all duration-150 p-1.5 gap-2.5 hover:bg-[#353439] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10e56a]"
              >
                <div className="relative w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-[#0e0e12]">
                  {playlist.artworkUrl ? (
                    <ResonanceImage
                      src={playlist.artworkUrl}
                      alt={`${playlist.title} playlist cover`}
                      className="w-full h-full object-cover"
                    />
                  ) : firstTrackId ? (
                    <ResonanceImage
                      src={tracks.find((t) => t.id === firstTrackId)?.artworkUrl || ''}
                      alt={`${tracks.find((t) => t.id === firstTrackId)?.title} cover`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#6fff91]">
                      <span className="material-symbols-outlined text-[24px] icon-filled">queue_music</span>
                    </div>
                  )}
                </div>
                <div className="flex flex-col min-w-0 pr-8">
                  <span className="text-[12px] leading-[16px] tracking-[0.02em] text-[#e4e1e7] truncate font-semibold">
                    {playlist.title}
                  </span>
                  <span className="text-[12px] leading-[16px] text-[#c6c6c7] truncate mt-0.5">
                    {playlist.trackIds.length} track{playlist.trackIds.length !== 1 ? 's' : ''}
                  </span>
                </div>
                <button
                  type="button"
                  aria-label={`Play ${playlist.title}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onPlayPlaylist(playlist);
                  }}
                  className={`absolute right-2 w-7 h-7 rounded-full bg-[#10e56a] text-[#006128] flex items-center justify-center shadow-md transition-opacity shrink-0 cursor-pointer ${
                    isPlaylistActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px] icon-filled">
                    {isPlaylistActive ? 'pause' : 'play_arrow'}
                  </span>
                </button>
              </div>
            );
          })}
          {/* Curated Mixes */}
          {jumpBackInMixes.map((mix) => {
            const isMixActive = mix.trackIds[0] === currentTrackId && isPlaying;
            return (
              <div
                key={mix.id}
                onClick={() => onPlayMix(mix)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onPlayMix(mix);
                  }
                }}
                className="group relative flex items-center bg-[#2a292e] rounded-xl overflow-hidden cursor-pointer active:scale-[0.98] transition-all duration-150 p-1.5 gap-2.5 hover:bg-[#353439] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10e56a]"
              >
                <ResonanceImage
                  src={mix.artworkUrl}
                  alt={mix.title}
                  className="w-12 h-12 rounded-lg object-cover shrink-0"
                />
                <div className="flex flex-col min-w-0 pr-8">
                  <span className="text-[12px] leading-[16px] tracking-[0.02em] text-[#e4e1e7] truncate font-semibold">
                    {mix.title}
                  </span>
                  <span className="text-[12px] leading-[16px] text-[#c6c6c7] truncate mt-0.5">
                    {mix.subtitle}
                  </span>
                </div>
                <button
                  type="button"
                  aria-label={`Play ${mix.title}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onPlayMix(mix);
                  }}
                  className={`absolute right-2 w-7 h-7 rounded-full bg-[#10e56a] text-[#006128] flex items-center justify-center shadow-md transition-opacity shrink-0 cursor-pointer ${
                    isMixActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px] icon-filled">
                    {isMixActive ? 'pause' : 'play_arrow'}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Made For You Carousel */}
      <section className="w-full mt-7">
        <div className="px-4 lg:px-8 flex items-center justify-between mb-3">
          <div className="flex flex-col">
            <span className="text-[10px] leading-[12px] tracking-[0.08em] font-bold uppercase text-[#6fff91]">
              Curated Mixes
            </span>
            <h2 className="font-display text-[18px] leading-[24px] tracking-[-0.015em] font-bold text-[#e4e1e7] mt-0.5">
              Made For You
            </h2>
          </div>
          <button
            type="button"
            aria-label="Scroll curated mixes"
            onClick={handleScrollMadeForYou}
            className="w-9 h-9 rounded-full bg-[#1f1f23] flex items-center justify-center text-[#c6c6c7] hover:text-[#e4e1e7] hover:bg-[#2a292e] transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">chevron_right</span>
          </button>
        </div>

        <div
          ref={madeForYouRef}
          className="flex gap-3.5 overflow-x-auto no-scrollbar px-4 lg:px-8 pb-1 lg:grid lg:grid-cols-4"
        >
          {madeForYouMixes.map((mix) => (
            <button
              key={mix.id}
              type="button"
              onClick={() => onPlayMix(mix)}
              className="group w-[164px] lg:w-auto shrink-0 flex flex-col bg-[#1b1b1f] hover:bg-[#2a292e] p-3 rounded-2xl transition-colors text-left cursor-pointer"
            >
              <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-[#0e0e12] mb-2.5">
                <ResonanceImage
                  src={mix.artworkUrl}
                  alt={mix.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute bottom-2 right-2 w-9 h-9 rounded-full bg-[#10e56a] text-[#003915] flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all">
                  <span className="material-symbols-outlined text-[20px] icon-filled">play_arrow</span>
                </div>
              </div>
              <span className="text-[14px] leading-[18px] font-bold text-[#e4e1e7] truncate w-full">
                {mix.title}
              </span>
              <span className="text-[12px] leading-[16px] text-[#c6c6c7] truncate w-full mt-0.5">
                {mix.subtitle}
              </span>
              {mix.curatorNote && (
                <span className="text-[11px] text-[#859583] truncate w-full mt-1">
                  {mix.curatorNote}
                </span>
              )}
            </button>
          ))}
        </div>
      </section>

      {/* Heavy Rotation Strip */}
      <section className="w-full px-4 lg:px-8 mt-7">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-[18px] leading-[24px] tracking-[-0.015em] font-bold text-[#e4e1e7]">
            Heavy Rotation
          </h2>
          <button
            type="button"
            onClick={onOpenSearch}
            className="text-[12px] font-semibold text-[#c6c6c7] hover:text-[#e4e1e7] transition-colors cursor-pointer"
          >
            Explore
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {heavyRotationMixes.map((mix) => (
            <button
              key={mix.id}
              type="button"
              onClick={() => onPlayMix(mix)}
              className="group flex items-center gap-3 p-2.5 rounded-2xl bg-[#1f1f23] hover:bg-[#2a292e] transition-colors text-left cursor-pointer"
            >
              <ResonanceImage
                src={mix.artworkUrl}
                alt={mix.title}
                className="w-12 h-12 rounded-xl object-cover shrink-0"
              />
              <div className="min-w-0 flex flex-col">
                <span className="text-[13px] font-semibold text-[#e4e1e7] truncate group-hover:text-[#6fff91] transition-colors">
                  {mix.title}
                </span>
                <span className="text-[11px] text-[#c6c6c7] truncate mt-0.5">{mix.subtitle}</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* New Releases Radar */}
      <section className="w-full px-4 lg:px-8 mt-7">
        <div className="flex items-center justify-between mb-3">
          <div>
            <span className="text-[10px] leading-[12px] tracking-[0.12em] text-[#6fff91] uppercase font-bold">
              Just Dropped
            </span>
            <h2 className="font-display text-[18px] leading-[24px] tracking-[-0.015em] font-bold text-[#e4e1e7] mt-0.5">
              New Releases Radar
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowAllReleases((v) => !v)}
            className="text-[12px] leading-[16px] tracking-[0.02em] font-semibold text-[#c6c6c7] hover:text-[#e4e1e7] transition-colors cursor-pointer py-1 px-2 -mr-2"
          >
            {showAllReleases ? 'Show less' : 'See all'}
          </button>
        </div>

        <div className="flex flex-col gap-2.5">
          {visibleReleases.map((track) => {
            const isTrackActive = track.id === currentTrackId && isPlaying;
            const releaseBadge = track.trackCountLabel || track.releaseType || 'Single';
            return (
              <div
                key={track.id}
                onClick={() => onPlayTrack(track.id, 'New Releases Radar')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onPlayTrack(track.id, 'New Releases Radar');
                  }
                }}
                className="flex items-center justify-between p-3 rounded-xl bg-[#2a292e] hover:bg-[#353439] transition-colors group cursor-pointer shadow-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <ResonanceImage
                    src={track.artworkUrl}
                    alt={`${track.title} cover`}
                    className="w-12 h-12 rounded-lg object-cover shrink-0"
                  />
                  <div className="flex flex-col min-w-0">
                    <span
                      className={`text-[14px] leading-[18px] tracking-[0.01em] truncate font-semibold ${
                        track.id === currentTrackId ? 'text-[#6fff91]' : 'text-[#e4e1e7]'
                      }`}
                    >
                      {track.title}
                    </span>
                    <div className="flex items-center gap-1.5 mt-0.5 min-w-0 text-[12px] leading-[16px] text-[#c6c6c7]">
                      <span className="text-[#6fff91] font-semibold shrink-0">{releaseBadge}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{track.artist}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    aria-label={`Add ${track.title} to queue`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onAddToQueue(track.id);
                    }}
                    className="w-10 h-10 rounded-full flex items-center justify-center text-[#c6c6c7] hover:text-[#6fff91] transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[20px]">add_circle</span>
                  </button>
                  <button
                    type="button"
                    aria-label={isTrackActive ? `Pause ${track.title}` : `Play ${track.title}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onPlayTrack(track.id, 'New Releases Radar');
                    }}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                      isTrackActive
                        ? 'bg-[#10e56a] text-[#006128]'
                        : 'bg-[#1f1f23] text-[#e4e1e7] group-hover:bg-[#10e56a] group-hover:text-[#006128]'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px] icon-filled">
                      {isTrackActive ? 'pause' : 'play_arrow'}
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
