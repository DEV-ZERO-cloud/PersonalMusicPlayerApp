import React, { useState } from 'react';
import { UserPlaylist, Track } from '../types/music';
import { ResonanceImage } from './ResonanceImage';
import { CreatePlaylistModal } from './CreatePlaylistModal';

interface AddToPlaylistSheetProps {
  isOpen: boolean;
  onClose: () => void;
  track: Track;
  playlists: UserPlaylist[];
  allTracks: Track[];
  onAddToPlaylist: (playlistId: string) => void;
  onCreatePlaylist: (title: string, description?: string, artworkUrl?: string) => void;
}

export const AddToPlaylistSheet: React.FC<AddToPlaylistSheetProps> = ({
  isOpen,
  onClose,
  track,
  playlists,
  allTracks,
  onAddToPlaylist,
  onCreatePlaylist,
}) => {
  const [showCreateModal, setShowCreateModal] = useState(false);

  if (!isOpen) return null;

  const trackMap = new Map(allTracks.map((t) => [t.id, t]));

  const getPlaylistTracks = (playlist: UserPlaylist): Track[] => {
    return playlist.trackIds.map((id) => trackMap.get(id)).filter((t): t is Track => Boolean(t));
  };

  const isTrackInPlaylist = (playlist: UserPlaylist): boolean => {
    return playlist.trackIds.includes(track.id);
  };

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className="fixed bottom-0 inset-x-0 z-50 rounded-t-3xl bg-[#1b1b1f] border-t border-white/10 p-4 pb-safe shadow-2xl animate-slide-up max-h-[80vh] flex flex-col"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-[#0e0e12]">
              <ResonanceImage
                src={track.artworkUrl}
                alt={`${track.title} cover`}
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <p className="text-[14px] font-semibold text-[#e4e1e7] truncate max-w-[200px]">{track.title}</p>
              <p className="text-[12px] text-[#c6c6c7] truncate max-w-[200px]">{track.artist}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-[#2a292e] flex items-center justify-center text-[#c6c6c7] hover:text-[#e4e1e7] cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="px-2 pb-2 text-[11px] font-bold uppercase tracking-wider text-[#6fff91]">
          Add to Playlist
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar space-y-2">
          {/* Create New Playlist Option */}
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="w-full flex items-center gap-3 p-3 rounded-2xl bg-[#1f1f23] hover:bg-[#2a292e] transition-colors cursor-pointer border border-[#10e56a]/30"
          >
            <div className="w-10 h-10 rounded-full bg-[#10e56a]/15 flex items-center justify-center shrink-0 text-[#10e56a]">
              <span className="material-symbols-outlined text-[20px]">add</span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[14px] font-semibold text-[#6fff91]">New Playlist</span>
              <span className="text-[12px] text-[#bacbb8]">Create a new playlist for this track</span>
            </div>
          </button>

          {/* Existing Playlists */}
          {playlists.length === 0 ? (
            <div className="p-6 text-center text-[#859583]">
              No playlists yet. Create your first one above!
            </div>
          ) : (
            playlists.map((playlist) => {
              const playlistTracks = getPlaylistTracks(playlist);
              const inPlaylist = isTrackInPlaylist(playlist);
              return (
                <button
                  key={playlist.id}
                  type="button"
                  onClick={() => {
                    if (!inPlaylist) {
                      onAddToPlaylist(playlist.id);
                      onClose();
                    }
                  }}
                  disabled={inPlaylist}
                  className={`w-full flex items-center gap-3 p-3 rounded-2xl bg-[#1f1f23] hover:bg-[#2a292e] transition-colors cursor-pointer text-left ${
                    inPlaylist ? 'opacity-60 cursor-not-allowed' : ''
                  }`}
                >
                  <div className="relative w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-[#0e0e12]">
                    {playlist.artworkUrl ? (
                      <ResonanceImage
                        src={playlist.artworkUrl}
                        alt={`${playlist.title} cover`}
                        className="w-full h-full object-cover"
                      />
                    ) : playlistTracks[0] ? (
                      <ResonanceImage
                        src={playlistTracks[0].artworkUrl}
                        alt={`${playlistTracks[0].title} cover`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#6fff91]">
                        <span className="material-symbols-outlined text-[20px] icon-filled">queue_music</span>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="text-[14px] font-semibold text-[#e4e1e7] truncate">{playlist.title}</span>
                    <span className="text-[12px] text-[#bacbb8] truncate">
                      {playlistTracks.length} track{playlistTracks.length !== 1 ? 's' : ''}
                      {inPlaylist && ' · Already added'}
                    </span>
                  </div>
                  {inPlaylist ? (
                    <span className="material-symbols-outlined text-[#10e56a] text-[20px] icon-filled">check_circle</span>
                  ) : (
                    <span className="material-symbols-outlined text-[#c6c6c7] text-[20px]">add_circle</span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      <CreatePlaylistModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreate={onCreatePlaylist}
        initialTrackIds={[track.id]}
      />
    </>
  );
};