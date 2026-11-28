export class QueueId {
  private constructor(private readonly value: string) {}

  static create(value: string): QueueId {
    if (!value || value.trim().length === 0) {
      throw new Error('QueueId cannot be empty');
    }
    return new QueueId(value.trim());
  }

  static generate(): QueueId {
    return new QueueId(`queue_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
  }

  getValue(): string {
    return this.value;
  }

  equals(other: QueueId): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}