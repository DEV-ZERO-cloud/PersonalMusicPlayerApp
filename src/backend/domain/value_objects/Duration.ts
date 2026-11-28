export class Duration {
  private constructor(private readonly milliseconds: number) {}

  static fromMilliseconds(ms: number): Duration {
    if (ms < 0) throw new Error('Duration cannot be negative');
    return new Duration(ms);
  }

  static fromSeconds(seconds: number): Duration {
    return Duration.fromMilliseconds(Math.round(seconds * 1000));
  }

  static fromMinutes(minutes: number): Duration {
    return Duration.fromSeconds(minutes * 60);
  }

  getMilliseconds(): number {
    return this.milliseconds;
  }

  getSeconds(): number {
    return Math.floor(this.milliseconds / 1000);
  }

  getMinutes(): number {
    return Math.floor(this.getSeconds() / 60);
  }

  getRemainingSeconds(): number {
    return this.getSeconds() % 60;
  }

  toString(): string {
    const mins = this.getMinutes();
    const secs = this.getRemainingSeconds();
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  toISOString(): string {
    const totalSeconds = this.getSeconds();
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }

  add(other: Duration): Duration {
    return Duration.fromMilliseconds(this.milliseconds + other.milliseconds);
  }

  subtract(other: Duration): Duration {
    return Duration.fromMilliseconds(Math.max(0, this.milliseconds - other.milliseconds));
  }

  multiply(factor: number): Duration {
    return Duration.fromMilliseconds(Math.round(this.milliseconds * factor));
  }

  percentageOf(total: Duration): number {
    if (total.milliseconds === 0) return 0;
    return (this.milliseconds / total.milliseconds) * 100;
  }

  equals(other: Duration): boolean {
    return this.milliseconds === other.milliseconds;
  }

  isZero(): boolean {
    return this.milliseconds === 0;
  }
}