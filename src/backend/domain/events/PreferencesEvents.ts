import { BaseDomainEvent } from './DomainEvent';

export class PreferencesUpdated extends BaseDomainEvent {
  constructor(
    public readonly keys: string[],
  ) {
    super('preferences.updated', 'preferences');
  }
}

export class PreferencesReset extends BaseDomainEvent {
  constructor() {
    super('preferences.reset', 'preferences');
  }
}

export type PreferencesEvent =
  | PreferencesUpdated
  | PreferencesReset;