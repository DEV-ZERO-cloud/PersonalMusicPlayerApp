export interface StoragePort {
  getString(key: string): Promise<string | null>;
  setString(key: string, value: string): Promise<void>;
  getNumber(key: string): Promise<number | null>;
  setNumber(key: string, value: number): Promise<void>;
  getBoolean(key: string): Promise<boolean | null>;
  setBoolean(key: string, value: boolean): Promise<void>;
  getObject<T>(key: string): Promise<T | null>;
  setObject<T>(key: string, value: T): Promise<void>;
  delete(key: string): Promise<void>;
  clear(): Promise<void>;
  getAllKeys(): Promise<string[]>;
  multiGet(keys: string[]): Promise<Array<[string, string | null]>>;
  multiSet(keyValuePairs: Array<[string, string]>: Promise<void>;
  multiRemove(keys: string[]): Promise<void>;
}

export interface StorageAdapter {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
  clear(): Promise<void>;
  getAllKeys(): Promise<string[]>;
  multiGet(keys: string[]): Promise<Array<[string, string | null]>>;
  multiSet(keyValuePairs: Array<[string, string]>: Promise<void>;
  multiRemove(keys: string[]): Promise<void>;
}

export class StoragePortAdapter implements StoragePort {
  constructor(private adapter: StorageAdapter) {}

  async getString(key: string): Promise<string | null> {
    return this.adapter.getItem(key);
  }

  async setString(key: string, value: string): Promise<void> {
    await this.adapter.setItem(key, value);
  }

  async getNumber(key: string): Promise<number | null> {
    const value = await this.adapter.getItem(key);
    return value !== null ? parseFloat(value) : null;
  }

  async setNumber(key: string, value: number): Promise<void> {
    await this.adapter.setItem(key, value.toString());
  }

  async getBoolean(key: string): Promise<boolean | null> {
    const value = await this.adapter.getItem(key);
    return value !== null ? value === 'true' : null;
  }

  async setBoolean(key: string, value: boolean): Promise<void> {
    await this.adapter.setItem(key, value.toString());
  }

  async getObject<T>(key: string): Promise<T | null> {
    const value = await this.adapter.getItem(key);
    return value !== null ? JSON.parse(value) : null;
  }

  async setObject<T>(key: string, value: T): Promise<void> {
    await this.adapter.setItem(key, JSON.stringify(value));
  }

  async delete(key: string): Promise<void> {
    await this.adapter.removeItem(key);
  }

  async clear(): Promise<void> {
    await this.adapter.clear();
  }

  async getAllKeys(): Promise<string[]> {
    return this.adapter.getAllKeys();
  }

  async multiGet(keys: string[]): Promise<Array<[string, string | null]>> {
    return this.adapter.multiGet(keys);
  }

  async multiSet(keyValuePairs: Array<[string, string]>): Promise<void> {
    await this.adapter.multiSet(keyValuePairs);
  }

  async multiRemove(keys: string[]): Promise<void> {
    await this.adapter.multiRemove(keys);
  }
}