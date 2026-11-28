import { container, registerToken } from './container';
import { TOKENS } from './tokens';
import { MMKVStorage } from '../infrastructure/storage/MMKVStorage';
import { TrackPlayerAdapter } from '../infrastructure/audio/TrackPlayerAdapter';
import { ExpoFileSystem } from '../infrastructure/filesystem/ExpoFileSystem';
import { ID3Parser } from '../infrastructure/metadata/ID3Parser';
import { ExpoNotifications } from '../infrastructure/notifications/ExpoNotifications';
import { ExpoBackgroundTask } from '../infrastructure/background/ExpoBackgroundTask';

import { MMKVTrackRepository } from '../infrastructure/repositories/MMKVTrackRepository';
import { MMKVArtistRepository } from '../infrastructure/repositories/MMKVArtistRepository';
import { MMKVAlbumRepository } from '../infrastructure/repositories/MMKVAlbumRepository';
import { MMKVPlaylistRepository } from '../infrastructure/repositories/MMKVPlaylistRepository';
import { MMKVQueueRepository } from '../infrastructure/repositories/MMKVQueueRepository';
import { MMKVPlaybackRepository } from '../infrastructure/repositories/MMKVPlaybackRepository';
import { MMKVPreferencesRepository } from '../infrastructure/repositories/MMKVPreferencesRepository';

import { PlaybackEngine } from '../domain/services/PlaybackEngine';
import { QueueManager } from '../domain/services/QueueManager';
import { LibraryScanner } from '../domain/services/LibraryScanner';
import { RecommendationEngine } from '../domain/services/RecommendationEngine';
import { ArtworkExtractor } from '../domain/services/ArtworkExtractor';

import { eventBus } from '../events/EventBus';

import { AppConfig } from './config';

export interface InfrastructureProviders {
  storage: MMKVStorage;
  audioPlayer: TrackPlayerAdapter;
  fileSystem: ExpoFileSystem;
  metadata: ID3Parser;
  notifications: ExpoNotifications;
  backgroundTask: ExpoBackgroundTask;
}

export function registerInfrastructureProviders(providers: InfrastructureProviders): void {
  registerToken(TOKENS.StoragePort, providers.storage);
  registerToken(TOKENS.AudioPlayerPort, providers.audioPlayer);
  registerToken(TOKENS.FileSystemPort, providers.fileSystem);
  registerToken(TOKENS.MetadataPort, providers.metadata);
  registerToken(TOKENS.NotificationPort, providers.notifications);
  registerToken(TOKENS.BackgroundTaskPort, providers.backgroundTask);
}

export function registerRepositories(): void {
  registerToken(TOKENS.TrackRepository, () => new MMKVTrackRepository(container.resolve(TOKENS.StoragePort)));
  registerToken(TOKENS.ArtistRepository, () => new MMKVArtistRepository(container.resolve(TOKENS.StoragePort)));
  registerToken(TOKENS.AlbumRepository, () => new MMKVAlbumRepository(container.resolve(TOKENS.StoragePort)));
  registerToken(TOKENS.PlaylistRepository, () => new MMKVPlaylistRepository(container.resolve(TOKENS.StoragePort)));
  registerToken(TOKENS.QueueRepository, () => new MMKVQueueRepository(container.resolve(TOKENS.StoragePort)));
  registerToken(TOKENS.PlaybackRepository, () => new MMKVPlaybackRepository(container.resolve(TOKENS.StoragePort)));
  registerToken(TOKENS.PreferencesRepository, () => new MMKVPreferencesRepository(container.resolve(TOKENS.StoragePort)));
}

export function registerDomainServices(): void {
  registerToken(TOKENS.PlaybackEngine, () => new PlaybackEngine(
    container.resolve(TOKENS.QueueRepository),
    container.resolve(TOKENS.PlaybackRepository),
    container.resolve(TOKENS.AppConfig).playbackEngine,
  ));

  registerToken(TOKENS.QueueManager, () => new QueueManager(
    container.resolve(TOKENS.QueueRepository),
    container.resolve(TOKENS.TrackRepository),
  ));

  registerToken(TOKENS.LibraryScanner, () => new LibraryScanner(
    container.resolve(TOKENS.TrackRepository),
    container.resolve(TOKENS.ArtistRepository),
    container.resolve(TOKENS.AlbumRepository),
    container.resolve(TOKENS.FileSystemPort),
    container.resolve(TOKENS.MetadataPort),
    container.resolve(TOKENS.AppConfig).libraryScanner,
  ));

  registerToken(TOKENS.RecommendationEngine, () => new RecommendationEngine(
    container.resolve(TOKENS.TrackRepository),
    container.resolve(TOKENS.ArtistRepository),
  ));

  registerToken(TOKENS.ArtworkExtractor, () => new ArtworkExtractor(
    container.resolve(TOKENS.MetadataPort),
    container.resolve(TOKENS.FileSystemPort),
  ));
}

export function registerEventBus(): void {
  registerToken(TOKENS.EventBus, eventBus);
}

export function registerUseCases(): void {
  const { PlayTrack } = require('../application/use-cases/player/PlayTrack');
  const { PausePlayback } = require('../application/use-cases/player/PausePlayback');
  const { ResumePlayback } = require('../application/use-cases/player/ResumePlayback');
  const { StopPlayback } = require('../application/use-cases/player/StopPlayback');
  const { SeekTo } = require('../application/use-cases/player/SeekTo');
  const { SetVolume } = require('../application/use-cases/player/SetVolume');
  const { SetMuted } = require('../application/use-cases/player/SetMuted');
  const { SetPlaybackRate } = require('../application/use-cases/player/SetPlaybackRate');
  const { PlayNext } = require('../application/use-cases/player/PlayNext');
  const { PlayPrevious } = require('../application/use-cases/player/PlayPrevious');
  const { TogglePlayPause } = require('../application/use-cases/player/TogglePlayPause');

  const { AddToQueue } = require('../application/use-cases/queue/AddToQueue');
  const { RemoveFromQueue } = require('../application/use-cases/queue/RemoveFromQueue');
  const { ClearQueue } = require('../application/use-cases/queue/ClearQueue');
  const { SetQueueCurrentIndex } = require('../application/use-cases/queue/SetQueueCurrentIndex');
  const { ReorderQueue } = require('../application/use-cases/queue/ReorderQueue');
  const { SetQueueShuffle } = require('../application/use-cases/queue/SetQueueShuffle');
  const { SetQueueRepeatMode } = require('../application/use-cases/queue/SetQueueRepeatMode');
  const { SetQueueAutoplay } = require('../application/use-cases/queue/SetQueueAutoplay');
  const { GetCurrentQueue } = require('../application/use-cases/queue/GetCurrentQueue');

  const { ScanLibrary } = require('../application/use-cases/library/ScanLibrary');
  const { GetTracks } = require('../application/use-cases/library/GetTracks');
  const { GetArtists } = require('../application/use-cases/library/GetArtists');
  const { GetAlbums } = require('../application/use-cases/library/GetAlbums');
  const { GetPlaylists } = require('../application/use-cases/library/GetPlaylists');
  const { SearchLibrary } = require('../application/use-cases/library/SearchLibrary');
  const { CreatePlaylist } = require('../application/use-cases/library/CreatePlaylist');
  const { UpdatePlaylist } = require('../application/use-cases/library/UpdatePlaylist');
  const { DeletePlaylist } = require('../application/use-cases/library/DeletePlaylist');
  const { AddToPlaylist } = require('../application/use-cases/library/AddToPlaylist');
  const { RemoveFromPlaylist } = require('../application/use-cases/library/RemoveFromPlaylist');
  const { ReorderPlaylist } = require('../application/use-cases/library/ReorderPlaylist');
  const { EditTrackMetadata } = require('../application/use-cases/library/EditTrackMetadata');
  const { GetTrackById } = require('../application/use-cases/library/GetTrackById');
  const { GetArtistById } = require('../application/use-cases/library/GetArtistById');
  const { GetAlbumById } = require('../application/use-cases/library/GetAlbumById');
  const { GetPlaylistById } = require('../application/use-cases/library/GetPlaylistById');
  const { GetFavorites } = require('../application/use-cases/library/GetFavorites');
  const { GetRecentTracks } = require('../application/use-cases/library/GetRecentTracks');
  const { GetTopTracks } = require('../application/use-cases/library/GetTopTracks');
  const { GetRecommendations } = require('../application/use-cases/library/GetRecommendations');
  const { GetSimilarTracks } = require('../application/use-cases/library/GetSimilarTracks');

  const { GetPreferences } = require('../application/use-cases/preferences/GetPreferences');
  const { UpdatePreferences } = require('../application/use-cases/preferences/UpdatePreferences');
  const { ResetPreferences } = require('../application/use-cases/preferences/ResetPreferences');

  registerToken(TOKENS.PlayTrack, () => new PlayTrack());
  registerToken(TOKENS.PausePlayback, () => new PausePlayback());
  registerToken(TOKENS.ResumePlayback, () => new ResumePlayback());
  registerToken(TOKENS.StopPlayback, () => new StopPlayback());
  registerToken(TOKENS.SeekTo, () => new SeekTo());
  registerToken(TOKENS.SetVolume, () => new SetVolume());
  registerToken(TOKENS.SetMuted, () => new SetMuted());
  registerToken(TOKENS.SetPlaybackRate, () => new SetPlaybackRate());
  registerToken(TOKENS.PlayNext, () => new PlayNext());
  registerToken(TOKENS.PlayPrevious, () => new PlayPrevious());
  registerToken(TOKENS.TogglePlayPause, () => new TogglePlayPause());

  registerToken(TOKENS.AddToQueue, () => new AddToQueue());
  registerToken(TOKENS.RemoveFromQueue, () => new RemoveFromQueue());
  registerToken(TOKENS.ClearQueue, () => new ClearQueue());
  registerToken(TOKENS.SetQueueCurrentIndex, () => new SetQueueCurrentIndex());
  registerToken(TOKENS.ReorderQueue, () => new ReorderQueue());
  registerToken(TOKENS.SetQueueShuffle, () => new SetQueueShuffle());
  registerToken(TOKENS.SetQueueRepeatMode, () => new SetQueueRepeatMode());
  registerToken(TOKENS.SetQueueAutoplay, () => new SetQueueAutoplay());
  registerToken(TOKENS.GetCurrentQueue, () => new GetCurrentQueue());

  registerToken(TOKENS.ScanLibrary, () => new ScanLibrary());
  registerToken(TOKENS.GetTracks, () => new GetTracks());
  registerToken(TOKENS.GetArtists, () => new GetArtists());
  registerToken(TOKENS.GetAlbums, () => new GetAlbums());
  registerToken(TOKENS.GetPlaylists, () => new GetPlaylists());
  registerToken(TOKENS.SearchLibrary, () => new SearchLibrary());
  registerToken(TOKENS.CreatePlaylist, () => new CreatePlaylist());
  registerToken(TOKENS.UpdatePlaylist, () => new UpdatePlaylist());
  registerToken(TOKENS.DeletePlaylist, () => new DeletePlaylist());
  registerToken(TOKENS.AddToPlaylist, () => new AddToPlaylist());
  registerToken(TOKENS.RemoveFromPlaylist, () => new RemoveFromPlaylist());
  registerToken(TOKENS.ReorderPlaylist, () => new ReorderPlaylist());
  registerToken(TOKENS.EditTrackMetadata, () => new EditTrackMetadata());
  registerToken(TOKENS.GetTrackById, () => new GetTrackById());
  registerToken(TOKENS.GetArtistById, () => new GetArtistById());
  registerToken(TOKENS.GetAlbumById, () => new GetAlbumById());
  registerToken(TOKENS.GetPlaylistById, () => new GetPlaylistById());
  registerToken(TOKENS.GetFavorites, () => new GetFavorites());
  registerToken(TOKENS.GetRecentTracks, () => new GetRecentTracks());
  registerToken(TOKENS.GetTopTracks, () => new GetTopTracks());
  registerToken(TOKENS.GetRecommendations, () => new GetRecommendations());
  registerToken(TOKENS.GetSimilarTracks, () => new GetSimilarTracks());

  registerToken(TOKENS.GetPreferences, () => new GetPreferences());
  registerToken(TOKENS.UpdatePreferences, () => new UpdatePreferences());
  registerToken(TOKENS.ResetPreferences, () => new ResetPreferences());
}

export function registerAll(config: AppConfig, infrastructure: InfrastructureProviders): void {
  registerToken(TOKENS.AppConfig, config);
  registerInfrastructureProviders(infrastructure);
  registerRepositories();
  registerDomainServices();
  registerEventBus();
  registerUseCases();
}