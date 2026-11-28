import { StoragePort } from '../../application/ports/StoragePort';

export interface EntityDTO {
  id: string;
  [key: string]: any;
}

export abstract class BaseMMKVRepository<T extends EntityDTO> {
  protected storage: StoragePort;
  protected prefix: string;
  protected idKey: string;

  constructor(storage: StoragePort, prefix: string, idKey = 'id') {
    this.storage = storage;
    this.prefix = prefix;
    this.idKey = idKey;
  }

  protected getKey(id: string): string {
    return `${this.prefix}:${id}`;
  }

  protected getAllKeysKey(): string {
    return `${this.prefix}:all_ids`;
  }

  protected getIndexKey(indexName: string, value: string): string {
    return `${this.prefix}:idx:${indexName}:${value}`;
  }

  async findById(id: string): Promise<T | null> {
    const data = await this.storage.getObject<T>(this.getKey(id));
    return data;
  }

  async findByIds(ids: string[]): Promise<T[]> {
    const results = await this.storage.multiGet(ids.map((id) => this.getKey(id)));
    return results
      .map(([, value]) => value ? JSON.parse(value) : null)
      .filter((item): item is T => item !== null);
  }

  async findAll(): Promise<T[]> {
    const allIds = await this.getAllIds();
    return this.findByIds(allIds);
  }

  async save(entity: T): Promise<void> {
    const key = this.getKey(entity[this.idKey]);
    await this.storage.setObject(key, entity);
    await this.addToAllIds(entity[this.idKey]);
    await this.updateIndexes(entity);
  }

  async saveMany(entities: T[]): Promise<void> {
    for (const entity of entities) {
      await this.save(entity);
    }
  }

  async delete(id: string): Promise<void> {
    const entity = await this.findById(id);
    if (entity) {
      await this.removeFromIndexes(entity);
    }
    await this.storage.delete(this.getKey(id));
    await this.removeFromAllIds(id);
  }

  async deleteMany(ids: string[]): Promise<void> {
    for (const id of ids) {
      await this.delete(id);
    }
  }

  async count(): Promise<number> {
    const allIds = await this.getAllIds();
    return allIds.length;
  }

  protected async getAllIds(): Promise<string[]> {
    const ids = await this.storage.getObject<string[]>(this.getAllKeysKey());
    return ids ?? [];
  }

  protected async addToAllIds(id: string): Promise<void> {
    const ids = await this.getAllIds();
    if (!ids.includes(id)) {
      ids.push(id);
      await this.storage.setObject(this.getAllKeysKey(), ids);
    }
  }

  protected async removeFromAllIds(id: string): Promise<void> {
    const ids = await this.getAllIds();
    const filtered = ids.filter((existingId) => existingId !== id);
    await this.storage.setObject(this.getAllKeysKey(), filtered);
  }

  protected async updateIndexes(entity: T): Promise<void> {}

  protected async removeFromIndexes(entity: T): Promise<void> {}

  protected buildIndexKey(indexName: string, value: string): string {
    return `${this.prefix}:idx:${indexName}:${value}`;
  }
}