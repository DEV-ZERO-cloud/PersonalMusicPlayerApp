export * from './domain';
export * from './application';
export * from './infrastructure';
export * from './di';
export * from './events';

import { container, registerAll } from './di';
import { defaultConfig, createConfig } from './di/config';
import { MMKVStorage } from './infrastructure/storage/MMKVStorage';
import { TrackPlayerAdapter } from './infrastructure/audio/TrackPlayerAdapter';
import { ExpoFileSystem } from './infrastructure/filesystem/ExpoFileSystem';
import { ID3Parser } from './infrastructure/metadata/ID3Parser';
import { ExpoNotifications } from './infrastructure/notifications/ExpoNotifications';
import { ExpoBackgroundTask } from './infrastructure/background/ExpoBackgroundTask';

export { container, registerAll, defaultConfig, createConfig };
export { MMKVStorage, TrackPlayerAdapter, ExpoFileSystem, ID3Parser, ExpoNotifications, ExpoBackgroundTask };