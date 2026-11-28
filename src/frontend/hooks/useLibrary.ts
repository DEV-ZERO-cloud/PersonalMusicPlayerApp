import { useState, useCallback } from 'react';
import { container } from '../../backend/di/container';
import { TOKENS } from '../../backend/di/tokens';
import { TrackRepository, TrackFilter, TrackSortOptions, PaginationOptions } from '../../backend/domain/repositories/TrackRepository';
import { ArtistRepository, ArtistFilter, ArtistSortOptions } from '../../backend/domain/repositories/ArtistRepository';
import { AlbumRepository, AlbumFilter, AlbumSortOptions } from '../../backend/domain/repositories/AlbumRepository';
import { PlaylistRepository, PlaylistFilter, PlaylistSortOptions } from '../../backend/domain/repositories/PlaylistRepository';
import { Track, Artist, Album, Playlist } from '../../backend/domain/entities';

export function useLibrary() {
  const trackRepo = container.resolve<TrackRepository>(TOKENS.TrackRepository);
  const artistRepo = container.resolve<ArtistRepository>(TOKENS.ArtistRepository);
  const albumRepo = container.resolve<AlbumRepository>(TOKENS.AlbumRepository);
  const playlistRepo = container.resolve<PlaylistRepository>(TOKENS.PlaylistRepository);

  const getTracks = useCallback(async (
    filter?: TrackFilter,
    sort?: TrackSortOptions,
    pagination?: PaginationOptions
  ) => {
    return trackRepo.findAll(filter, sort, pagination);
  }, [trackRepo]);

  const getTrackById = useCallback(async (trackId: string) => {
    return trackRepo.findById({ getValue: () => trackId } as any);
  }, [trackRepo]);

  const getArtists = useCallback(async (
    filter?: ArtistFilter,
    sort?: ArtistSortOptions,
    pagination?: PaginationOptions
  ) => {
    return artistRepo.findAll(filter, sort, pagination);
  }, [artistRepo]);

  const getAlbums = useCallback(async (
    filter?: AlbumFilter,
    sort?: AlbumSortOptions,
    pagination?: PaginationOptions
  ) => {
    return albumRepo.findAll(filter, sort, pagination);
  }, [albumRepo]);

  const getPlaylists = useCallback(async (
    filter?: PlaylistFilter,
    sort?: PlaylistSortOptions,
    pagination?: PaginationOptions
  ) => {
    return playlistRepo.findAll(filter, sort, pagination);
  }, [playlistRepo]);

  const search = useCallback(async (query: string, filter?: any, pagination?: PaginationOptions) => {
    return trackRepo.search(query, filter, pagination);
  }, [trackRepo]);

  const getFavorites = useCallback(async (pagination?: PaginationOptions) => {
    return trackRepo.findFavorites(pagination);
  }, [trackRepo]);

  const getRecentTracks = useCallback(async (limit: number) => {
    return trackRepo.findRecent(limit);
  }, [trackRepo]);

  const getTopTracks = useCallback(async (limit: number) => {
    return trackRepo.findMostPlayed(limit);
  }, [trackRepo]);

  return {
    getTracks,
    getTrackById,
    getArtists,
    getAlbums,
    getPlaylists,
    search,
    getFavorites,
    getRecentTracks,
    getTopTracks,
  };
}