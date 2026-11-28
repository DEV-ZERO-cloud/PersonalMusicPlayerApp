import { Artwork } from '../value_objects/Artwork';
import { MetadataPort } from '../../application/ports/MetadataPort';
import { FileSystemPort } from '../../application/ports/FileSystemPort';

export interface ExtractedArtwork {
  artwork: Artwork | null;
  mimeType: string;
  width: number;
  height: number;
  size: number;
}

export class ArtworkExtractor {
  private metadata: MetadataPort;
  private fileSystem: FileSystemPort;

  constructor(metadata: MetadataPort, fileSystem: FileSystemPort) {
    this.metadata = metadata;
    this.fileSystem = fileSystem;
  }

  async extractFromFile(filePath: string): Promise<ExtractedArtwork | null> {
    try {
      const artworkData = await this.metadata.extractArtwork(filePath);
      if (!artworkData) return null;

      const mimeType = this.detectMimeType(artworkData);
      const dimensions = await this.getImageDimensions(artworkData);

      return {
        artwork: Artwork.create(
          `data:${mimeType};base64,${this.toBase64(artworkData)}`,
          dimensions.width,
          dimensions.height,
          mimeType,
          artworkData.length,
        ),
        mimeType,
        width: dimensions.width,
        height: dimensions.height,
        size: artworkData.length,
      };
    } catch (error) {
      console.error('Failed to extract artwork:', error);
      return null;
    }
  }

  async extractAndSave(filePath: string, outputDir: string): Promise<Artwork | null> {
    const extracted = await this.extractFromFile(filePath);
    if (!extracted) return null;

    const filename = `artwork_${Date.now()}.${this.getExtension(extracted.mimeType)}`;
    const outputPath = `${outputDir}/${filename}`;

    await this.fileSystem.writeFile(outputPath, this.base64ToBuffer(extracted.artwork.getUri().split(',')[1]));

    return Artwork.create(
      outputPath,
      extracted.width,
      extracted.height,
      extracted.mimeType,
      extracted.size,
    );
  }

  async embedArtwork(audioFilePath: string, artworkPath: string): Promise<boolean> {
    try {
      const artworkData = await this.fileSystem.readFile(artworkPath);
      await this.metadata.writeArtwork(audioFilePath, artworkData);
      return true;
    } catch (error) {
      console.error('Failed to embed artwork:', error);
      return false;
    }
  }

  async removeArtwork(audioFilePath: string): Promise<boolean> {
    try {
      await this.metadata.removeArtwork(audioFilePath);
      return true;
    } catch (error) {
      console.error('Failed to remove artwork:', error);
      return false;
    }
  }

  private detectMimeType(data: Buffer): string {
    if (data.length < 12) return 'image/jpeg';

    const header = data.subarray(0, 12);

    if (header[0] === 0xff && header[1] === 0xd8) return 'image/jpeg';
    if (header[0] === 0x89 && header[1] === 0x50 && header[2] === 0x4e && header[3] === 0x47) return 'image/png';
    if (header[0] === 0x47 && header[1] === 0x49 && header[2] === 0x46) return 'image/gif';
    if (header[0] === 0x52 && header[1] === 0x49 && header[2] === 0x46 && header[3] === 0x46) return 'image/webp';
    if (header[0] === 0x42 && header[1] === 0x4d) return 'image/bmp';
    if (header[0] === 0x00 && header[1] === 0x00 && header[2] === 0x00 && header[3] === 0x0c) return 'image/heic';

    return 'image/jpeg';
  }

  private async getImageDimensions(data: Buffer): Promise<{ width: number; height: number }> {
    const mimeType = this.detectMimeType(data);

    try {
      if (mimeType === 'image/jpeg') {
        return this.getJpegDimensions(data);
      } else if (mimeType === 'image/png') {
        return this.getPngDimensions(data);
      } else if (mimeType === 'image/gif') {
        return this.getGifDimensions(data);
      } else if (mimeType === 'image/webp') {
        return this.getWebpDimensions(data);
      }
    } catch (error) {
      console.error('Failed to get image dimensions:', error);
    }

    return { width: 0, height: 0 };
  }

  private getJpegDimensions(data: Buffer): { width: number; height: number } {
    let offset = 2;
    while (offset < data.length) {
      if (data[offset] === 0xff) {
        const marker = data[offset + 1];
        if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
          const height = (data[offset + 5] << 8) | data[offset + 6];
          const width = (data[offset + 7] << 8) | data[offset + 8];
          return { width, height };
        }
        const length = (data[offset + 2] << 8) | data[offset + 3];
        offset += 2 + length;
      } else {
        offset++;
      }
    }
    return { width: 0, height: 0 };
  }

  private getPngDimensions(data: Buffer): { width: number; height: number } {
    if (data.length < 24) return { width: 0, height: 0 };
    const width = (data[16] << 24) | (data[17] << 16) | (data[18] << 8) | data[19];
    const height = (data[20] << 24) | (data[21] << 16) | (data[22] << 8) | data[23];
    return { width, height };
  }

  private getGifDimensions(data: Buffer): { width: number; height: number } {
    if (data.length < 10) return { width: 0, height: 0 };
    const width = data[6] | (data[7] << 8);
    const height = data[8] | (data[9] << 8);
    return { width, height };
  }

  private getWebpDimensions(data: Buffer): { width: number; height: number } {
    if (data.length < 30) return { width: 0, height: 0 };
    if (data[12] === 0x56 && data[13] === 0x50 && data[14] === 0x38) {
      const width = data[26] | (data[27] << 8) | (data[28] << 16);
      const height = data[29] | (data[30] << 8) | (data[31] << 16);
      return { width, height };
    }
    return { width: 0, height: 0 };
  }

  private toBase64(buffer: Buffer): string {
    return buffer.toString('base64');
  }

  private base64ToBuffer(base64: string): Buffer {
    return Buffer.from(base64, 'base64');
  }

  private getExtension(mimeType: string): string {
    switch (mimeType) {
      case 'image/jpeg':
        return 'jpg';
      case 'image/png':
        return 'png';
      case 'image/gif':
        return 'gif';
      case 'image/webp':
        return 'webp';
      case 'image/bmp':
        return 'bmp';
      case 'image/heic':
        return 'heic';
      default:
        return 'jpg';
    }
  }
}