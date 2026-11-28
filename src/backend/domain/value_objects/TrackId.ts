export class TrackId {
  private constructor(private readonly value: string) {}

  static create(value: string): TrackId {
    if (!value || value.trim().length === 0) {
      throw new Error('TrackId cannot be empty');
    }
    return new TrackId(value.trim());
  }

  static generate(): TrackId {
    return new TrackId(`track_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
  }

  getValue(): string {
    return this.value;
  }

  equals(other: TrackId): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}