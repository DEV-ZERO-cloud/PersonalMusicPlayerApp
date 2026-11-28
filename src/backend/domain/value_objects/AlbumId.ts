export class AlbumId {
  private constructor(private readonly value: string) {}

  static create(value: string): AlbumId {
    if (!value || value.trim().length === 0) {
      throw new Error('AlbumId cannot be empty');
    }
    return new AlbumId(value.trim());
  }

  static generate(): AlbumId {
    return new AlbumId(`album_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
  }

  getValue(): string {
    return this.value;
  }

  equals(other: AlbumId): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}