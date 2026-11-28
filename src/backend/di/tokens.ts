export const TOKENS = {
  // Repositories
  TrackRepository: Symbol('TrackRepository'),
  ArtistRepository: Symbol('ArtistRepository'),
  AlbumRepository: Symbol('AlbumRepository'),
  PlaylistRepository: Symbol('PlaylistRepository'),
  QueueRepository: Symbol('QueueRepository'),
  PlaybackRepository: Symbol('PlaybackRepository'),
  PreferencesRepository: Symbol('PreferencesRepository'),

  // Ports (Infrastructure interfaces)
  AudioPlayerPort: Symbol('AudioPlayerPort'),
  StoragePort: Symbol('StoragePort'),
  FileSystemPort: Symbol('FileSystemPort'),
  MetadataPort: Symbol('MetadataPort'),
  NotificationPort: Symbol('NotificationPort'),
  BackgroundTaskPort: Symbol('BackgroundTaskPort'),

  // Domain Services
  PlaybackEngine: Symbol('PlaybackEngine'),
  QueueManager: Symbol('QueueManager'),
  LibraryScanner: Symbol('LibraryScanner'),
  RecommendationEngine: Symbol('RecommendationEngine'),
  ArtworkExtractor: Symbol('ArtworkExtractor'),

  // Application Use Cases
  // Player
  PlayTrack: Symbol('PlayTrack'),
  PausePlayback: Symbol('PausePlayback'),
  ResumePlayback: Symbol('ResumePlayback'),
  StopPlayback: Symbol('StopPlayback'),
  SeekTo: Symbol('SeekTo'),
  SetVolume: Symbol('SetVolume'),
  SetMuted: Symbol('SetMuted'),
  SetPlaybackRate: Symbol('SetPlaybackRate'),
  PlayNext: Symbol('PlayNext'),
  PlayPrevious: Symbol('PlayPrevious'),
  TogglePlayPause: Symbol('TogglePlayPause'),

  // Queue
  AddToQueue: Symbol('AddToQueue'),
  RemoveFromQueue: Symbol('RemoveFromQueue'),
  ClearQueue: Symbol('ClearQueue'),
  SetQueueCurrentIndex: Symbol('SetQueueCurrentIndex'),
  ReorderQueue: Symbol('ReorderQueue'),
  SetQueueShuffle: Symbol('SetQueueShuffle'),
  SetQueueRepeatMode: Symbol('SetQueueRepeatMode'),
  SetQueueAutoplay: Symbol('SetQueueAutoplay'),
  GetCurrentQueue: Symbol('GetCurrentQueue'),

  // Library
  ScanLibrary: Symbol('ScanLibrary'),
  GetTracks: Symbol('GetTracks'),
  GetArtists: Symbol('GetArtists'),
  GetAlbums: Symbol('GetAlbums'),
  GetPlaylists: Symbol('GetPlaylists'),
  SearchLibrary: Symbol('SearchLibrary'),
  CreatePlaylist: Symbol('CreatePlaylist'),
  UpdatePlaylist: Symbol('UpdatePlaylist'),
  DeletePlaylist: Symbol('DeletePlaylist'),
  AddToPlaylist: Symbol('AddToPlaylist'),
  RemoveFromPlaylist: Symbol('RemoveFromPlaylist'),
  ReorderPlaylist: Symbol('ReorderPlaylist'),
  EditTrackMetadata: Symbol('EditTrackMetadata'),
  GetTrackById: Symbol('GetTrackById'),
  GetArtistById: Symbol('GetArtistById'),
  GetAlbumById: Symbol('GetAlbumById'),
  GetPlaylistById: Symbol('GetPlaylistById'),
  GetFavorites: Symbol('GetFavorites'),
  GetRecentTracks: Symbol('GetRecentTracks'),
  GetTopTracks: Symbol('GetTopTracks'),
  GetRecommendations: Symbol('GetRecommendations'),
  GetSimilarTracks: Symbol('GetSimilarTracks'),

  // Preferences
  GetPreferences: Symbol('GetPreferences'),
  UpdatePreferences: Symbol('UpdatePreferences'),
  ResetPreferences: Symbol('ResetPreferences'),

  // Event Bus
  EventBus: Symbol('EventBus'),

  // Config
  AppConfig: Symbol('AppConfig'),
} as const;

export type TokenKey = keyof typeof TOKENS;
export type TokenValue = (typeof TOKENS)[TokenKey];