import React, { useRef, useState } from 'react';
import { CURATED_MIXES } from '../data/catalog';
import { CuratedMix, Track, UserPlaylist } from '../types/music';
import { formatTime } from '../utils/formatTime';
import { ResonanceImage } from '../components/ResonanceImage';
import { PlaylistGrid } from '../components/PlaylistGrid';
import { CreatePlaylistModal } from '../components/CreatePlaylistModal';

interface LibraryScreenProps {
  tracks: Track[];
  currentTrackId: string;
  isPlaying: boolean;
  playlists: UserPlaylist[];
  onPlayTrack: (trackId: string, context?: string) => void;
  onPlayMix: (mix: CuratedMix) => void;
  onPlayPlaylist: (playlist: UserPlaylist) => void;
  onCreatePlaylist: (title: string, description?: string, artworkUrl?: string) => void;
  onEditPlaylist: (playlist: UserPlaylist) => void;
  onDeletePlaylist: (playlistId: string) => void;
  onToggleFavorite: (trackId: string) => void;
  onAddToQueue: (trackId: string) => void;
  onEditTrack: (trackId: string) => void;
  onAddLocalAudioFile: (file: File) => void;
}

type LibraryFilter = 'all' | 'favorites' | 'playlists' | 'local';

export const LibraryScreen: React.FC<LibraryScreenProps> = ({
  tracks,
  currentTrackId,
  isPlaying,
  playlists,
  onPlayTrack,
  onPlayMix,
  onPlayPlaylist,
  onCreatePlaylist,
  onEditPlaylist,
  onDeletePlaylist,
  onToggleFavorite,
  onAddToQueue,
  onEditTrack,
  onAddLocalAudioFile,
}) => {
  const [filter, setFilter] = useState<LibraryFilter>('all');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [createPlaylistOpen, setCreatePlaylistOpen] = useState(false);

  const favoriteTracks = tracks.filter((t) => t.isFavorite);
  const localTracks = tracks.filter((t) => t.isLocalFile);

  const filteredTracks =
    filter === 'favorites'
      ? favoriteTracks
      : filter === 'local'
      ? localTracks
      : tracks;

  return (
    <React.Fragment>
      <div className="flex flex-col w-full max-w-6xl mx-auto px-4 lg:px-8 pt-4 pb-36 lg:pb-28">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-4 mb-5">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#6fff91]">
            Personal Archive
          </span>
          <h2 className="font-display text-[24px] font-bold text-[#e4e1e7] mt-0.5">
            Your Library
          </h2>
        </div>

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
          className="h-10 px-4 rounded-full bg-[#10e56a] text-[#003915] text-[13px] font-bold flex items-center gap-1.5 active:scale-95 transition-transform cursor-pointer whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[18px]">upload_file</span>
          <span>Import Audio</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar mb-6">
        {(
          [
            { id: 'all', label: `All Tracks (${tracks.length})` },
            { id: 'favorites', label: `Favorites (${favoriteTracks.length})` },
            { id: 'playlists', label: 'Playlists' },
            { id: 'local', label: `Local Files (${localTracks.length})` },
          ] as { id: LibraryFilter; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-4 py-2 rounded-full text-[12px] font-semibold shrink-0 transition-all cursor-pointer ${
              filter === tab.id
                ? 'bg-[#e4e1e7] text-[#131317]'
                : 'bg-[#2a292e] text-[#c6c6c7] hover:text-[#e4e1e7]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Playlists View */}
      {filter === 'playlists' ? (
        <PlaylistGrid
          playlists={playlists}
          allTracks={tracks}
          onPlayPlaylist={onPlayPlaylist}
          onEditPlaylist={onEditPlaylist}
          onDeletePlaylist={onDeletePlaylist}
          onCreatePlaylist={() => setCreatePlaylistOpen(true)}
          emptyMessage="No playlists yet"
        />
      ) : filteredTracks.length === 0 ? (
        <div className="p-8 rounded-2xl bg-[#1b1b1f] text-center flex flex-col items-center">
          <span className="material-symbols-outlined text-[40px] text-[#859583] mb-2">
            audio_file
          </span>
          <p className="text-[15px] font-semibold text-[#e4e1e7]">
            {filter === 'local' ? 'No local audio files imported yet' : 'No tracks in this view'}
          </p>
          <p className="text-[12px] text-[#bacbb8] mt-1">
            {filter === 'local'
              ? 'Use Import Audio to load MP3, WAV, FLAC, or OGG files from your device.'
              : 'Favorite tracks from Discovery or Now Playing to collect them here.'}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {filteredTracks.map((track) => {
            const isCurrent = track.id === currentTrackId;
            return (
              <div
                key={track.id}
                onClick={() => onPlayTrack(track.id, 'Your Library')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onPlayTrack(track.id, 'Your Library');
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
                      {track.artist} · {track.album} · {formatTime(track.durationSeconds)}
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
                    className={`w-10 h-10 rounded-full flex items-center justify-center cursor-pointer ${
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

                  <button
                    type="button"
                    aria-label={`Edit ${track.title} info`}
                    title="Edit Track Info"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditTrack(track.id);
                    }}
                    className="w-10 h-10 rounded-full flex items-center justify-center text-[#c6c6c7] hover:text-[#6fff91] cursor-pointer"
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
                    className="w-10 h-10 rounded-full flex items-center justify-center text-[#c6c6c7] hover:text-[#e4e1e7] cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[20px]">add_circle</span>
                  </button>

                  <button
                    type="button"
                    aria-label={isCurrent && isPlaying ? 'Pause' : 'Play'}
                    onClick={(e) => {
                      e.stopPropagation();
                      onPlayTrack(track.id, 'Your Library');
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
     </div>

     <CreatePlaylistModal
       isOpen={createPlaylistOpen}
       onClose={() => setCreatePlaylistOpen(false)}
       onCreate={onCreatePlaylist}
     />
    </React.Fragment>
  );
 };
