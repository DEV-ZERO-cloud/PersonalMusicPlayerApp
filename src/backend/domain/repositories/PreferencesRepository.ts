import { UserPreferences } from '../entities/UserPreferences';

export interface PreferencesRepository {
  getPreferences(): Promise<UserPreferences>;
  savePreferences(preferences: UserPreferences): Promise<void>;
  resetPreferences(): Promise<void>;
}