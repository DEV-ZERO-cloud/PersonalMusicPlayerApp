export interface UserPreferencesProps {
  theme: 'dark' | 'light' | 'system';
  language: string;
  audioQuality: 'low' | 'standard' | 'high' | 'lossless' | 'hi_res';
  equalizerEnabled: boolean;
  equalizerPreset: string | null;
  crossfadeEnabled: boolean;
  crossfadeDuration: number;
  gaplessPlayback: boolean;
  normalizeVolume: boolean;
  downloadQuality: 'low' | 'standard' | 'high' | 'lossless';
  downloadOnWifiOnly: boolean;
  showExplicitContent: boolean;
  autoPlayNext: boolean;
  notificationsEnabled: boolean;
  backgroundPlayback: boolean;
  lockScreenControls: boolean;
  lastSyncAt: Date | null;
  metadata: Record<string, unknown>;
}

export class UserPreferences {
  private constructor(private readonly props: UserPreferencesProps) {}

  static create(): UserPreferences {
    return new UserPreferences({
      theme: 'dark',
      language: 'es',
      audioQuality: 'high',
      equalizerEnabled: false,
      equalizerPreset: null,
      crossfadeEnabled: false,
      crossfadeDuration: 0,
      gaplessPlayback: true,
      normalizeVolume: false,
      downloadQuality: 'high',
      downloadOnWifiOnly: true,
      showExplicitContent: true,
      autoPlayNext: true,
      notificationsEnabled: true,
      backgroundPlayback: true,
      lockScreenControls: true,
      lastSyncAt: null,
      metadata: {},
    });
  }

  static reconstruct(props: UserPreferencesProps): UserPreferences {
    return new UserPreferences(props);
  }

  getTheme(): 'dark' | 'light' | 'system' {
    return this.props.theme;
  }

  getLanguage(): string {
    return this.props.language;
  }

  getAudioQuality(): 'low' | 'standard' | 'high' | 'lossless' | 'hi_res' {
    return this.props.audioQuality;
  }

  isEqualizerEnabled(): boolean {
    return this.props.equalizerEnabled;
  }

  getEqualizerPreset(): string | null {
    return this.props.equalizerPreset;
  }

  isCrossfadeEnabled(): boolean {
    return this.props.crossfadeEnabled;
  }

  getCrossfadeDuration(): number {
    return this.props.crossfadeDuration;
  }

  isGaplessPlayback(): boolean {
    return this.props.gaplessPlayback;
  }

  isNormalizeVolume(): boolean {
    return this.props.normalizeVolume;
  }

  getDownloadQuality(): 'low' | 'standard' | 'high' | 'lossless' {
    return this.props.downloadQuality;
  }

  isDownloadOnWifiOnly(): boolean {
    return this.props.downloadOnWifiOnly;
  }

  isShowExplicitContent(): boolean {
    return this.props.showExplicitContent;
  }

  isAutoPlayNext(): boolean {
    return this.props.autoPlayNext;
  }

  isNotificationsEnabled(): boolean {
    return this.props.notificationsEnabled;
  }

  isBackgroundPlayback(): boolean {
    return this.props.backgroundPlayback;
  }

  isLockScreenControls(): boolean {
    return this.props.lockScreenControls;
  }

  getLastSyncAt(): Date | null {
    return this.props.lastSyncAt;
  }

  getMetadata(): Record<string, unknown> {
    return { ...this.props.metadata };
  }

  setTheme(theme: 'dark' | 'light' | 'system'): UserPreferences {
    return this.withModification({ theme });
  }

  setLanguage(language: string): UserPreferences {
    return this.withModification({ language });
  }

  setAudioQuality(quality: 'low' | 'standard' | 'high' | 'lossless' | 'hi_res'): UserPreferences {
    return this.withModification({ audioQuality: quality });
  }

  setEqualizerEnabled(enabled: boolean): UserPreferences {
    return this.withModification({ equalizerEnabled: enabled });
  }

  setEqualizerPreset(preset: string | null): UserPreferences {
    return this.withModification({ equalizerPreset: preset });
  }

  setCrossfadeEnabled(enabled: boolean): UserPreferences {
    return this.withModification({ crossfadeEnabled: enabled });
  }

  setCrossfadeDuration(duration: number): UserPreferences {
    return this.withModification({ crossfadeDuration: Math.max(0, Math.min(12, duration)) });
  }

  setGaplessPlayback(enabled: boolean): UserPreferences {
    return this.withModification({ gaplessPlayback: enabled });
  }

  setNormalizeVolume(enabled: boolean): UserPreferences {
    return this.withModification({ normalizeVolume: enabled });
  }

  setDownloadQuality(quality: 'low' | 'standard' | 'high' | 'lossless'): UserPreferences {
    return this.withModification({ downloadQuality: quality });
  }

  setDownloadOnWifiOnly(enabled: boolean): UserPreferences {
    return this.withModification({ downloadOnWifiOnly: enabled });
  }

  setShowExplicitContent(enabled: boolean): UserPreferences {
    return this.withModification({ showExplicitContent: enabled });
  }

  setAutoPlayNext(enabled: boolean): UserPreferences {
    return this.withModification({ autoPlayNext: enabled });
  }

  setNotificationsEnabled(enabled: boolean): UserPreferences {
    return this.withModification({ notificationsEnabled: enabled });
  }

  setBackgroundPlayback(enabled: boolean): UserPreferences {
    return this.withModification({ backgroundPlayback: enabled });
  }

  setLockScreenControls(enabled: boolean): UserPreferences {
    return this.withModification({ lockScreenControls: enabled });
  }

  updateLastSyncAt(): UserPreferences {
    return this.withModification({ lastSyncAt: new Date() });
  }

  updateMetadata(key: string, value: unknown): UserPreferences {
    const metadata = { ...this.props.metadata, [key]: value };
    return this.withModification({ metadata });
  }

  private withModification(changes: Partial<UserPreferencesProps>): UserPreferences {
    return new UserPreferences({
      ...this.props,
      ...changes,
    });
  }

  toDTO(): UserPreferencesProps {
    return { ...this.props };
  }

  equals(other: UserPreferences): boolean {
    return JSON.stringify(this.props) === JSON.stringify(other.props);
  }
}