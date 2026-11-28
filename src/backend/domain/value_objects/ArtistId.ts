export class ArtistId {
  private constructor(private readonly value: string) {}

  static create(value: string): ArtistId {
    if (!value || value.trim().length === 0) {
      throw new Error('ArtistId cannot be empty');
    }
    return new ArtistId(value.trim());
  }

  static generate(): ArtistId {
    return new ArtistId(`artist_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
  }

  getValue(): string {
    return this.value;
  }

  equals(other: ArtistId): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}