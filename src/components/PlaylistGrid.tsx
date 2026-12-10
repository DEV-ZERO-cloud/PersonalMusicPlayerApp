import React from 'react';
import { UserPlaylist, Track } from '../types/music';
import { PlaylistCard } from './PlaylistCard';

interface PlaylistGridProps {
  playlists: UserPlaylist[];
  allTracks: Track[];
  onPlayPlaylist: (playlist: UserPlaylist) => void;
  onEditPlaylist?: (playlist: UserPlaylist) => void;
  onDeletePlaylist?: (playlistId: string) => void;
  onCreatePlaylist: (title: string, description?: string, artworkUrl?: string) => void;
  emptyMessage?: string;
  className?: string;
}

export const PlaylistGrid: React.FC<PlaylistGridProps> = ({
  playlists,
  allTracks,
  onPlayPlaylist,
  onEditPlaylist,
  onDeletePlaylist,
  onCreatePlaylist,
  emptyMessage = 'No playlists yet',
  className = '',
}) => {
  const trackMap = new Map(allTracks.map((t) => [t.id, t]));

  const getPlaylistTracks = (playlist: UserPlaylist): Track[] => {
    return playlist.trackIds.map((id) => trackMap.get(id)).filter((t): t is Track => Boolean(t));
  };

  if (playlists.length === 0) {
    return (
      <div className={`p-8 rounded-2xl bg-[#1b1b1f] text-center flex flex-col items-center ${className}`}>
        <span className="material-symbols-outlined text-[#859583] text-[40px] mb-2">queue_music</span>
        <p className="text-[15px] font-semibold text-[#e4e1e7]">{emptyMessage}</p>
        <p className="text-[12px] text-[#bacbb8] mt-1">Create your first playlist to organize your favorite tracks</p>
        <button
          type="button"
          onClick={() => onCreatePlaylist('', '', undefined)}
          className="mt-4 h-10 px-4 rounded-full bg-[#10e56a] text-[#003915] text-[13px] font-bold flex items-center gap-1.5 active:scale-95 transition-transform cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span>Create Playlist</span>
        </button>
      </div>
    );
  }

  return (
    <div className={`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 ${className}`}>
      {playlists.map((playlist) => {
        const playlistTracks = getPlaylistTracks(playlist);
        return (
          <PlaylistCard
            key={playlist.id}
            playlist={playlist}
            tracks={playlistTracks}
            onPlay={() => onPlayPlaylist(playlist)}
            onEdit={onEditPlaylist ? () => onEditPlaylist!(playlist) : undefined}
            onDelete={onDeletePlaylist ? () => onDeletePlaylist!(playlist.id) : undefined}
          />
        );
      })}
    </div>
  );
};