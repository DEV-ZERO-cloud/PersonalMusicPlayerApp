import { container } from '../../../../di/container';
import { TOKENS } from '../../../../di/tokens';
import { PreferencesRepository } from '../../../../domain/repositories/PreferencesRepository';

export interface UpdatePreferencesInput {
  theme?: 'dark' | 'light' | 'system';
  language?: string;
  audioQuality?: 'low' | 'standard' | 'high' | 'lossless' | 'hi_res';
  equalizerEnabled?: boolean;
  equalizerPreset?: string | null;
  crossfadeEnabled?: boolean;
  crossfadeDuration?: number;
  gaplessPlayback?: boolean;
  normalizeVolume?: boolean;
  downloadQuality?: 'low' | 'standard' | 'high' | 'lossless';
  downloadOnWifiOnly?: boolean;
  showExplicitContent?: boolean;
  autoPlayNext?: boolean;
  notificationsEnabled?: boolean;
  backgroundPlayback?: boolean;
  lockScreenControls?: boolean;
}

export class UpdatePreferences {
  private preferencesRepo = container.resolve<PreferencesRepository>(TOKENS.PreferencesRepository);

  async execute(input: UpdatePreferencesInput): Promise<void> {
    let preferences = await this.preferencesRepo.getPreferences();

    if (input.theme !== undefined) preferences = preferences.setTheme(input.theme);
    if (input.language !== undefined) preferences = preferences.setLanguage(input.language);
    if (input.audioQuality !== undefined) preferences = preferences.setAudioQuality(input.audioQuality);
    if (input.equalizerEnabled !== undefined) preferences = preferences.setEqualizerEnabled(input.equalizerEnabled);
    if (input.equalizerPreset !== undefined) preferences = preferences.setEqualizerPreset(input.equalizerPreset);
    if (input.crossfadeEnabled !== undefined) preferences = preferences.setCrossfadeEnabled(input.crossfadeEnabled);
    if (input.crossfadeDuration !== undefined) preferences = preferences.setCrossfadeDuration(input.crossfadeDuration);
    if (input.gaplessPlayback !== undefined) preferences = preferences.setGaplessPlayback(input.gaplessPlayback);
    if (input.normalizeVolume !== undefined) preferences = preferences.setNormalizeVolume(input.normalizeVolume);
    if (input.downloadQuality !== undefined) preferences = preferences.setDownloadQuality(input.downloadQuality);
    if (input.downloadOnWifiOnly !== undefined) preferences = preferences.setDownloadOnWifiOnly(input.downloadOnWifiOnly);
    if (input.showExplicitContent !== undefined) preferences = preferences.setShowExplicitContent(input.showExplicitContent);
    if (input.autoPlayNext !== undefined) preferences = preferences.setAutoPlayNext(input.autoPlayNext);
    if (input.notificationsEnabled !== undefined) preferences = preferences.setNotificationsEnabled(input.notificationsEnabled);
    if (input.backgroundPlayback !== undefined) preferences = preferences.setBackgroundPlayback(input.backgroundPlayback);
    if (input.lockScreenControls !== undefined) preferences = preferences.setLockScreenControls(input.lockScreenControls);

    await this.preferencesRepo.savePreferences(preferences);
  }
}