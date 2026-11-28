export * from './DomainEvent';
export * from './TrackEvents';
export * from './QueueEvents';
export * from './PlaybackEvents';
export * from './LibraryEvents';
export * from './PreferencesEvents';

import { TrackEvent } from './TrackEvents';
import { QueueEvent } from './QueueEvents';
import { PlaybackEvent } from './PlaybackEvents';
import { LibraryEvent } from './LibraryEvents';
import { PreferencesEvent } from './PreferencesEvents';

export type DomainEvent =
  | TrackEvent
  | QueueEvent
  | PlaybackEvent
  | LibraryEvent
  | PreferencesEvent;