import { StoragePort } from '../../application/ports/StoragePort';

let MMKV: any;

try {
  MMKV = require('react-native-mmkv').MMKV;
} catch (error) {
  console.warn('react-native-mmkv not available, using fallback');
}

export class MMKVStorage implements StoragePort {
  private storage: any;
  private fallback: Map<string, string> = new Map();
  private useFallback: boolean = false;

  constructor(instanceId = 'default') {
    if (MMKV) {
      try {
        this.storage = new MMKV({ id: instanceId });
      } catch (error) {
        console.warn('Failed to initialize MMKV, using fallback:', error);
        this.useFallback = true;
      }
    } else {
      this.useFallback = true;
    }
  }

  async getString(key: string): Promise<string | null> {
    if (this.useFallback) {
      return this.fallback.get(key) ?? null;
    }
    return this.storage.getString(key) ?? null;
  }

  async setString(key: string, value: string): Promise<void> {
    if (this.useFallback) {
      this.fallback.set(key, value);
      return;
    }
    this.storage.set(key, value);
  }

  async getNumber(key: string): Promise<number | null> {
    if (this.useFallback) {
      const value = this.fallback.get(key);
      return value !== undefined ? parseFloat(value) : null;
    }
    const value = this.storage.getNumber(key);
    return value !== undefined ? value : null;
  }

  async setNumber(key: string, value: number): Promise<void> {
    if (this.useFallback) {
      this.fallback.set(key, value.toString());
      return;
    }
    this.storage.set(key, value);
  }

  async getBoolean(key: string): Promise<boolean | null> {
    if (this.useFallback) {
      const value = this.fallback.get(key);
      return value !== undefined ? value === 'true' : null;
    }
    const value = this.storage.getBoolean(key);
    return value !== undefined ? value : null;
  }

  async setBoolean(key: string, value: boolean): Promise<void> {
    if (this.useFallback) {
      this.fallback.set(key, value.toString());
      return;
    }
    this.storage.set(key, value);
  }

  async getObject<T>(key: string): Promise<T | null> {
    if (this.useFallback) {
      const value = this.fallback.get(key);
      return value !== undefined ? JSON.parse(value) : null;
    }
    const value = this.storage.getString(key);
    return value !== undefined ? JSON.parse(value) : null;
  }

  async setObject<T>(key: string, value: T): Promise<void> {
    if (this.useFallback) {
      this.fallback.set(key, JSON.stringify(value));
      return;
    }
    this.storage.set(key, JSON.stringify(value));
  }

  async delete(key: string): Promise<void> {
    if (this.useFallback) {
      this.fallback.delete(key);
      return;
    }
    this.storage.delete(key);
  }

  async clear(): Promise<void> {
    if (this.useFallback) {
      this.fallback.clear();
      return;
    }
    this.storage.clearAll();
  }

  async getAllKeys(): Promise<string[]> {
    if (this.useFallback) {
      return Array.from(this.fallback.keys());
    }
    return this.storage.getAllKeys() ?? [];
  }

  async multiGet(keys: string[]): Promise<Array<[string, string | null]>> {
    if (this.useFallback) {
      return keys.map((key) => [key, this.fallback.get(key) ?? null]);
    }
    return keys.map((key) => [key, this.storage.getString(key) ?? null]);
  }

  async multiSet(keyValuePairs: Array<[string, string]>): Promise<void> {
    if (this.useFallback) {
      for (const [key, value] of keyValuePairs) {
        this.fallback.set(key, value);
      }
      return;
    }
    for (const [key, value] of keyValuePairs) {
      this.storage.set(key, value);
    }
  }

  async multiRemove(keys: string[]): Promise<void> {
    if (this.useFallback) {
      for (const key of keys) {
        this.fallback.delete(key);
      }
      return;
    }
    for (const key of keys) {
      this.storage.delete(key);
    }
  }

  getFallbackKeys(): string[] {
    return Array.from(this.fallback.keys());
  }

  isUsingFallback(): boolean {
    return this.useFallback;
  }
}