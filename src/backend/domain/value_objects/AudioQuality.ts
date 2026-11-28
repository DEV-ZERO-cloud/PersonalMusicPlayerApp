export enum AudioCodec {
  MP3 = 'mp3',
  AAC = 'aac',
  FLAC = 'flac',
  ALAC = 'alac',
  OGG = 'ogg',
  OPUS = 'opus',
  WAV = 'wav',
  AIFF = 'aiff',
}

export enum AudioQualityTier {
  LOW = 'low',
  STANDARD = 'standard',
  HIGH = 'high',
  LOSSLESS = 'lossless',
  HI_RES = 'hi_res',
}

export class AudioQuality {
  private constructor(
    private readonly codec: AudioCodec,
    private readonly bitrate: number,
    private readonly sampleRate: number,
    private readonly bitDepth: number,
    private readonly tier: AudioQualityTier,
    private readonly isLossless: boolean,
  ) {}

  static create(
    codec: AudioCodec,
    bitrate: number,
    sampleRate: number,
    bitDepth: number,
  ): AudioQuality {
    let tier: AudioQualityTier;
    let isLossless: boolean;

    if (codec === AudioCodec.FLAC || codec === AudioCodec.ALAC || codec === AudioCodec.WAV || codec === AudioCodec.AIFF) {
      isLossless = true;
      tier = sampleRate > 48000 ? AudioQualityTier.HI_RES : AudioQualityTier.LOSSLESS;
    } else {
      isLossless = false;
      if (bitrate >= 320) tier = AudioQualityTier.HIGH;
      else if (bitrate >= 192) tier = AudioQualityTier.STANDARD;
      else tier = AudioQualityTier.LOW;
    }

    return new AudioQuality(codec, bitrate, sampleRate, bitDepth, tier, isLossless);
  }

  static lossless(codec: AudioCodec, sampleRate: number, bitDepth: number): AudioQuality {
    return new AudioQuality(codec, 0, sampleRate, bitDepth, AudioQualityTier.LOSSLESS, true);
  }

  static hiRes(codec: AudioCodec, sampleRate: number, bitDepth: number): AudioQuality {
    return new AudioQuality(codec, 0, sampleRate, bitDepth, AudioQualityTier.HI_RES, true);
  }

  getCodec(): AudioCodec {
    return this.codec;
  }

  getBitrate(): number {
    return this.bitrate;
  }

  getSampleRate(): number {
    return this.sampleRate;
  }

  getBitDepth(): number {
    return this.bitDepth;
  }

  getTier(): AudioQualityTier {
    return this.tier;
  }

  isLosslessQuality(): boolean {
    return this.isLossless;
  }

  getDisplayName(): string {
    if (this.isLossless) {
      return `${this.codec.toUpperCase()} ${this.sampleRate / 1000}kHz/${this.bitDepth}bit`;
    }
    return `${this.codec.toUpperCase()} ${this.bitrate}kbps`;
  }

  equals(other: AudioQuality): boolean {
    return (
      this.codec === other.codec &&
      this.bitrate === other.bitrate &&
      this.sampleRate === other.sampleRate &&
      this.bitDepth === other.bitDepth
    );
  }
}