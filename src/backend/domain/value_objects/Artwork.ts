export class Artwork {
  private constructor(
    private readonly uri: string,
    private readonly width: number,
    private readonly height: number,
    private readonly mimeType: string,
    private readonly size: number,
  ) {}

  static create(uri: string, width: number, height: number, mimeType: string, size: number): Artwork {
    if (!uri || uri.trim().length === 0) {
      throw new Error('Artwork URI cannot be empty');
    }
    if (width <= 0 || height <= 0) {
      throw new Error('Artwork dimensions must be positive');
    }
    return new Artwork(uri.trim(), width, height, mimeType, size);
  }

  static fromUri(uri: string): Artwork {
    return new Artwork(uri, 0, 0, 'unknown', 0);
  }

  getUri(): string {
    return this.uri;
  }

  getWidth(): number {
    return this.width;
  }

  getHeight(): number {
    return this.height;
  }

  getMimeType(): string {
    return this.mimeType;
  }

  getSize(): number {
    return this.size;
  }

  getAspectRatio(): number {
    if (this.height === 0) return 1;
    return this.width / this.height;
  }

  isSquare(): boolean {
    return this.width === this.height && this.width > 0;
  }

  isPlaceholder(): boolean {
    return this.width === 0 && this.height === 0;
  }

  equals(other: Artwork): boolean {
    return this.uri === other.uri;
  }
}