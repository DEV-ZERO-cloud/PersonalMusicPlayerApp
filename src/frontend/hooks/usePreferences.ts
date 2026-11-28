import { useState, useEffect, useCallback } from 'react';
import { container } from '../../backend/di/container';
import { TOKENS } from '../../backend/di/tokens';
import { PreferencesRepository } from '../../backend/domain/repositories/PreferencesRepository';
import { UserPreferences } from '../../backend/domain/entities/UserPreferences';

export function usePreferences() {
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [loading, setLoading] = useState(true);

  const preferencesRepo = container.resolve<PreferencesRepository>(TOKENS.PreferencesRepository);

  useEffect(() => {
    const load = async () => {
      const prefs = await preferencesRepo.getPreferences();
      setPreferences(prefs);
      setLoading(false);
    };
    load();
  }, [preferencesRepo]);

  const update = useCallback(async (updates: Partial<UserPreferences>) => {
    if (!preferences) return;

    let updated = preferences;
    if (updates.theme !== undefined) updated = updated.setTheme(updates.theme);
    if (updates.language !== undefined) updated = updated.setLanguage(updates.language);
    if (updates.audioQuality !== undefined) updated = updated.setAudioQuality(updates.audioQuality);
    if (updates.equalizerEnabled !== undefined) updated = updated.setEqualizerEnabled(updates.equalizerEnabled);
    if (updates.equalizerPreset !== undefined) updated = updated.setEqualizerPreset(updates.equalizerPreset);
    if (updates.crossfadeEnabled !== undefined) updated = updated.setCrossfadeEnabled(updates.crossfadeEnabled);
    if (updates.crossfadeDuration !== undefined) updated = updated.setCrossfadeDuration(updates.crossfadeDuration);
    if (updates.gaplessPlayback !== undefined) updated = updated.setGaplessPlayback(updates.gaplessPlayback);
    if (updates.normalizeVolume !== undefined) updated = updated.setNormalizeVolume(updates.normalizeVolume);
    if (updates.downloadQuality !== undefined) updated = updated.setDownloadQuality(updates.downloadQuality);
    if (updates.downloadOnWifiOnly !== undefined) updated = updated.setDownloadOnWifiOnly(updates.downloadOnWifiOnly);
    if (updates.showExplicitContent !== undefined) updated = updated.setShowExplicitContent(updates.showExplicitContent);
    if (updates.autoPlayNext !== undefined) updated = updated.setAutoPlayNext(updates.autoPlayNext);
    if (updates.notificationsEnabled !== undefined) updated = updated.setNotificationsEnabled(updates.notificationsEnabled);
    if (updates.backgroundPlayback !== undefined) updated = updated.setBackgroundPlayback(updates.backgroundPlayback);
    if (updates.lockScreenControls !== undefined) updated = updated.setLockScreenControls(updates.lockScreenControls);

    await preferencesRepo.savePreferences(updated);
    setPreferences(updated);
  }, [preferences, preferencesRepo]);

  const reset = useCallback(async () => {
    await preferencesRepo.resetPreferences();
    const prefs = await preferencesRepo.getPreferences();
    setPreferences(prefs);
  }, [preferencesRepo]);

  return {
    preferences,
    loading,
    update,
    reset,
    theme: preferences?.getTheme() ?? 'dark',
    language: preferences?.getLanguage() ?? 'es',
    audioQuality: preferences?.getAudioQuality() ?? 'high',
  };
}