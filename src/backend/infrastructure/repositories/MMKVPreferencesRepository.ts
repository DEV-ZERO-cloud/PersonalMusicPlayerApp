import { PreferencesRepository } from '../../../domain/repositories/PreferencesRepository';
import { UserPreferences } from '../../../domain/entities/UserPreferences';
import { StoragePort } from '../../../application/ports/StoragePort';

interface UserPreferencesDTO {
  theme: string;
  language: string;
  audioQuality: string;
  equalizerEnabled: boolean;
  equalizerPreset: string | null;
  crossfadeEnabled: boolean;
  crossfadeDuration: number;
  gaplessPlayback: boolean;
  normalizeVolume: boolean;
  downloadQuality: string;
  downloadOnWifiOnly: boolean;
  showExplicitContent: boolean;
  autoPlayNext: boolean;
  notificationsEnabled: boolean;
  backgroundPlayback: boolean;
  lockScreenControls: boolean;
  lastSyncAt: string | null;
  metadata: Record<string, unknown>;
}

const PREFERENCES_KEY = 'user_preferences';

export class MMKVPreferencesRepository implements PreferencesRepository {
  constructor(private storage: StoragePort) {}

  async getPreferences(): Promise<UserPreferences> {
    const dto = await this.storage.getObject<UserPreferencesDTO>(PREFERENCES_KEY);
    if (!dto) {
      return UserPreferences.create();
    }
    return this.toEntity(dto);
  }

  async savePreferences(preferences: UserPreferences): Promise<void> {
    await this.storage.setObject(PREFERENCES_KEY, this.toDTO(preferences));
  }

  async resetPreferences(): Promise<void> {
    await this.storage.delete(PREFERENCES_KEY);
  }

  private toDTO(preferences: UserPreferences): UserPreferencesDTO {
    return {
      theme: preferences.getTheme(),
      language: preferences.getLanguage(),
      audioQuality: preferences.getAudioQuality(),
      equalizerEnabled: preferences.isEqualizerEnabled(),
      equalizerPreset: preferences.getEqualizerPreset(),
      crossfadeEnabled: preferences.isCrossfadeEnabled(),
      crossfadeDuration: preferences.getCrossfadeDuration(),
      gaplessPlayback: preferences.isGaplessPlayback(),
      normalizeVolume: preferences.isNormalizeVolume(),
      downloadQuality: preferences.getDownloadQuality(),
      downloadOnWifiOnly: preferences.isDownloadOnWifiOnly(),
      showExplicitContent: preferences.isShowExplicitContent(),
      autoPlayNext: preferences.isAutoPlayNext(),
      notificationsEnabled: preferences.isNotificationsEnabled(),
      backgroundPlayback: preferences.isBackgroundPlayback(),
      lockScreenControls: preferences.isLockScreenControls(),
      lastSyncAt: preferences.getLastSyncAt()?.toISOString() ?? null,
      metadata: preferences.getMetadata(),
    };
  }

  private toEntity(dto: UserPreferencesDTO): UserPreferences {
    const { UserPreferences } = require('../../../domain');

    return UserPreferences.reconstruct({
      theme: dto.theme as 'dark' | 'light' | 'system',
      language: dto.language,
      audioQuality: dto.audioQuality as any,
      equalizerEnabled: dto.equalizerEnabled,
      equalizerPreset: dto.equalizerPreset,
      crossfadeEnabled: dto.crossfadeEnabled,
      crossfadeDuration: dto.crossfadeDuration,
      gaplessPlayback: dto.gaplessPlayback,
      normalizeVolume: dto.normalizeVolume,
      downloadQuality: dto.downloadQuality as any,
      downloadOnWifiOnly: dto.downloadOnWifiOnly,
      showExplicitContent: dto.showExplicitContent,
      autoPlayNext: dto.autoPlayNext,
      notificationsEnabled: dto.notificationsEnabled,
      backgroundPlayback: dto.backgroundPlayback,
      lockScreenControls: dto.lockScreenControls,
      lastSyncAt: dto.lastSyncAt ? new Date(dto.lastSyncAt) : null,
      metadata: dto.metadata,
    });
  }
}