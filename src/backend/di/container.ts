import { TOKENS, TokenKey } from './tokens';

type Factory<T> = () => T;
type Provider<T> = T | Factory<T>;

interface Registration<T> {
  factory: Factory<T>;
  singleton: boolean;
  instance?: T;
}

class Container {
  private registrations = new Map<symbol, Registration<unknown>>();
  private resolving = new Set<symbol>();

  register<T>(token: symbol, provider: Provider<T>, singleton = true): void {
    const factory = typeof provider === 'function' ? (provider as Factory<T>) : () => provider;
    this.registrations.set(token, { factory, singleton, instance: undefined });
  }

  registerSingleton<T>(token: symbol, factory: Factory<T>): void {
    this.register(token, factory, true);
  }

  registerTransient<T>(token: symbol, factory: Factory<T>): void {
    this.register(token, factory, false);
  }

  registerInstance<T>(token: symbol, instance: T): void {
    this.registrations.set(token, { factory: () => instance, singleton: true, instance });
  }

  resolve<T>(token: symbol): T {
    if (this.resolving.has(token)) {
      throw new Error(`Circular dependency detected for token: ${token.toString()}`);
    }

    const registration = this.registrations.get(token);
    if (!registration) {
      throw new Error(`No registration found for token: ${token.toString()}`);
    }

    if (registration.singleton && registration.instance !== undefined) {
      return registration.instance as T;
    }

    this.resolving.add(token);
    try {
      const instance = registration.factory();
      if (registration.singleton) {
        registration.instance = instance;
      }
      return instance as T;
    } finally {
      this.resolving.delete(token);
    }
  }

  async resolveAsync<T>(token: symbol): Promise<T> {
    if (this.resolving.has(token)) {
      throw new Error(`Circular dependency detected for token: ${token.toString()}`);
    }

    const registration = this.registrations.get(token);
    if (!registration) {
      throw new Error(`No registration found for token: ${token.toString()}`);
    }

    if (registration.singleton && registration.instance !== undefined) {
      return registration.instance as T;
    }

    this.resolving.add(token);
    try {
      const factoryResult = registration.factory();
      const instance = factoryResult instanceof Promise ? await factoryResult : factoryResult;
      if (registration.singleton) {
        registration.instance = instance;
      }
      return instance as T;
    } finally {
      this.resolving.delete(token);
    }
  }

  has(token: symbol): boolean {
    return this.registrations.has(token);
  }

  unregister(token: symbol): void {
    this.registrations.delete(token);
  }

  clear(): void {
    this.registrations.clear();
    this.resolving.clear();
  }

  getRegistrations(): symbol[] {
    return Array.from(this.registrations.keys());
  }
}

export const container = new Container();

export function getContainer(): Container {
  return container;
}

export function registerToken<T>(token: symbol, provider: Provider<T>, singleton = true): void {
  container.register(token, provider, singleton);
}

export function resolveToken<T>(token: symbol): T {
  return container.resolve(token);
}

export async function resolveTokenAsync<T>(token: symbol): Promise<T> {
  return container.resolveAsync(token);
}