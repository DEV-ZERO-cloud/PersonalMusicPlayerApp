import { DomainEvent } from '../domain/events';

type EventHandler<T extends DomainEvent> = (event: T) => void | Promise<void>;

interface Subscription {
  unsubscribe: () => void;
}

class EventBus {
  private handlers = new Map<string, Set<EventHandler<DomainEvent>>>();
  private wildcardHandlers = new Set<EventHandler<DomainEvent>>();

  publish<T extends DomainEvent>(event: T): void {
    const eventName = event.eventName;

    const specificHandlers = this.handlers.get(eventName);
    if (specificHandlers) {
      for (const handler of specificHandlers) {
        try {
          handler(event);
        } catch (error) {
          console.error(`Error in event handler for ${eventName}:`, error);
        }
      }
    }

    for (const handler of this.wildcardHandlers) {
      try {
        handler(event);
      } catch (error) {
        console.error(`Error in wildcard event handler for ${eventName}:`, error);
      }
    }
  }

  publishAsync<T extends DomainEvent>(event: T): Promise<void[]> {
    const eventName = event.eventName;
    const promises: Promise<void>[] = [];

    const specificHandlers = this.handlers.get(eventName);
    if (specificHandlers) {
      for (const handler of specificHandlers) {
        promises.push(
          Promise.resolve().then(() => handler(event)).catch((error) => {
            console.error(`Error in async event handler for ${eventName}:`, error);
          }),
        );
      }
    }

    for (const handler of this.wildcardHandlers) {
      promises.push(
        Promise.resolve().then(() => handler(event)).catch((error) => {
          console.error(`Error in async wildcard event handler for ${eventName}:`, error);
        }),
      );
    }

    return Promise.all(promises);
  }

  subscribe<T extends DomainEvent>(eventName: string, handler: EventHandler<T>): Subscription {
    if (!this.handlers.has(eventName)) {
      this.handlers.set(eventName, new Set());
    }
    this.handlers.get(eventName)!.add(handler as EventHandler<DomainEvent>);

    return {
      unsubscribe: () => this.unsubscribe(eventName, handler as EventHandler<DomainEvent>),
    };
  }

  subscribeToPattern(pattern: string, handler: EventHandler<DomainEvent>): Subscription {
    const regex = new RegExp(`^${pattern.replace(/\*/g, '.*')}$`);
    const wrappedHandler = (event: DomainEvent) => {
      if (regex.test(event.eventName)) {
        handler(event);
      }
    };
    this.wildcardHandlers.add(wrappedHandler);

    return {
      unsubscribe: () => this.wildcardHandlers.delete(wrappedHandler),
    };
  }

  subscribeAll(handler: EventHandler<DomainEvent>): Subscription {
    this.wildcardHandlers.add(handler);
    return {
      unsubscribe: () => this.wildcardHandlers.delete(handler),
    };
  }

  unsubscribe(eventName: string, handler: EventHandler<DomainEvent>): void {
    const handlers = this.handlers.get(eventName);
    if (handlers) {
      handlers.delete(handler);
      if (handlers.size === 0) {
        this.handlers.delete(eventName);
      }
    }
  }

  clear(): void {
    this.handlers.clear();
    this.wildcardHandlers.clear();
  }

  getHandlerCount(eventName?: string): number {
    if (eventName) {
      return this.handlers.get(eventName)?.size ?? 0;
    }
    let count = this.wildcardHandlers.size;
    for (const handlers of this.handlers.values()) {
      count += handlers.size;
    }
    return count;
  }
}

export const eventBus = new EventBus();