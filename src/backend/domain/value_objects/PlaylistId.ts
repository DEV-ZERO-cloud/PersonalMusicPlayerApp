export class PlaylistId {
  private constructor(private readonly value: string) {}

  static create(value: string): PlaylistId {
    if (!value || value.trim().length === 0) {
      throw new Error('PlaylistId cannot be empty');
    }
    return new PlaylistId(value.trim());
  }

  static generate(): PlaylistId {
    return new PlaylistId(`playlist_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
  }

  getValue(): string {
    return this.value;
  }

  equals(other: PlaylistId): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}