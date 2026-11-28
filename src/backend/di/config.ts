export interface PlaybackEngineConfig {
  crossfadeDuration: number;
  gaplessPlayback: boolean;
  normalizeVolume: boolean;
}

export interface LibraryScannerConfig {
  supportedExtensions: string[];
  extractArtwork: boolean;
  maxFileSize: number;
}

export interface AppConfig {
  playbackEngine: PlaybackEngineConfig;
  libraryScanner: LibraryScannerConfig;
  audio: {
    defaultVolume: number;
    maxPlaybackRate: number;
    minPlaybackRate: number;
  };
  queue: {
    maxHistorySize: number;
    maxUpcomingSize: number;
  };
  storage: {
    mmkvInstanceId: string;
  };
}

export const defaultConfig: AppConfig = {
  playbackEngine: {
    crossfadeDuration: 0,
    gaplessPlayback: true,
    normalizeVolume: false,
  },
  libraryScanner: {
    supportedExtensions: ['.mp3', '.flac', '.m4a', '.aac', '.ogg', '.opus', '.wav', '.aiff'],
    extractArtwork: true,
    maxFileSize: 500 * 1024 * 1024,
  },
  audio: {
    defaultVolume: 1,
    maxPlaybackRate: 2,
    minPlaybackRate: 0.5,
  },
  queue: {
    maxHistorySize: 100,
    maxUpcomingSize: 50,
  },
  storage: {
    mmkvInstanceId: 'personal_music_player',
  },
};

export function createConfig(overrides: Partial<AppConfig> = {}): AppConfig {
  return {
    ...defaultConfig,
    ...overrides,
    playbackEngine: { ...defaultConfig.playbackEngine, ...overrides.playbackEngine },
    libraryScanner: { ...defaultConfig.libraryScanner, ...overrides.libraryScanner },
    audio: { ...defaultConfig.audio, ...overrides.audio },
    queue: { ...defaultConfig.queue, ...overrides.queue },
    storage: { ...defaultConfig.storage, ...overrides.storage },
  };
}