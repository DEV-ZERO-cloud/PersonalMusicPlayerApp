export interface MediaNotification {
  title: string;
  artist: string;
  artwork?: string;
  playbackState: 'playing' | 'paused' | 'stopped' | 'buffering';
  position: number;
  duration: number;
  actions: MediaNotificationAction[];
}

export interface MediaNotificationAction {
  action: 'play' | 'pause' | 'next' | 'previous' | 'stop' | 'seek' | 'close';
  label: string;
  icon?: string;
}

export interface NotificationPort {
  showMediaNotification(notification: MediaNotification): Promise<void>;
  updateMediaNotification(notification: Partial<MediaNotification>): Promise<void>;
  hideMediaNotification(): Promise<void>;
  setMediaSessionPlaybackState(state: MediaSessionPlaybackState): Promise<void>;
  setMediaSessionMetadata(metadata: MediaSessionMetadata): Promise<void>;
  setMediaSessionActionHandler(action: MediaSessionAction, handler: () => Promise<void>): Promise<void>;
  requestNotificationPermission(): Promise<boolean>;
  scheduleNotification(notification: ScheduledNotification): Promise<string>;
  cancelNotification(id: string): Promise<void>;
  cancelAllNotifications(): Promise<void>;
}

export interface MediaSessionPlaybackState {
  state: 'playing' | 'paused' | 'stopped' | 'buffering' | 'error';
  position: number;
  duration: number;
  speed: number;
  lastUpdated: number;
}

export interface MediaSessionMetadata {
  title: string;
  artist: string;
  album: string;
  artwork: MediaSessionArtwork[];
}

export interface MediaSessionArtwork {
  src: string;
  sizes: string;
  type: string;
}

export type MediaSessionAction =
  | 'play'
  | 'pause'
  | 'seekto'
  | 'seekbackward'
  | 'seekforward'
  | 'previoustrack'
  | 'nexttrack'
  | 'stop'
  | 'skipad';

export interface ScheduledNotification {
  id: string;
  title: string;
  body: string;
  data?: Record<string, unknown>;
  trigger: NotificationTrigger;
  sound?: string;
  badge?: number;
  categoryId?: string;
}

export type NotificationTrigger =
  | { type: 'time'; timestamp: number }
  | { type: 'interval'; intervalMs: number; repeats: boolean }
  | { type: 'daily'; hour: number; minute: number }
  | { type: 'weekly'; dayOfWeek: number; hour: number; minute: number };