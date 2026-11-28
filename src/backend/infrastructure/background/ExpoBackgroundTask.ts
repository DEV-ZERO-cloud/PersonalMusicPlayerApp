import { BackgroundTaskPort, BackgroundTaskScheduleOptions, BackgroundTaskDefinition } from '../../application/ports/BackgroundTaskPort';

let TaskManager: any;

try {
  TaskManager = require('expo-task-manager');
} catch (error) {
  console.warn('expo-task-manager not available');
}

let BackgroundFetch: any;

try {
  BackgroundFetch = require('expo-background-fetch');
} catch (error) {
  console.warn('expo-background-fetch not available');
}

export class ExpoBackgroundTask implements BackgroundTaskPort {
  private taskDefinitions = new Map<string, BackgroundTaskDefinition>();

  async registerTask(taskName: string, taskFunction: () => Promise<void>): Promise<void> {
    if (!TaskManager) return;

    this.taskDefinitions.set(taskName, { name: taskName, function: taskFunction });

    try {
      await TaskManager.defineTask(taskName, async () => {
        try {
          await taskFunction();
          return BackgroundFetch.BackgroundFetchResult.NewData;
        } catch (error) {
          console.error(`Background task ${taskName} failed:`, error);
          return BackgroundFetch.BackgroundFetchResult.Failed;
        }
      });
    } catch (error) {
      console.error(`Failed to register task ${taskName}:`, error);
      throw error;
    }
  }

  async unregisterTask(taskName: string): Promise<void> {
    if (!TaskManager) return;
    this.taskDefinitions.delete(taskName);
    try {
      await TaskManager.unregisterTaskAsync(taskName);
    } catch (error) {
      console.error(`Failed to unregister task ${taskName}:`, error);
    }
  }

  async scheduleTask(taskName: string, options: BackgroundTaskScheduleOptions = {}): Promise<void> {
    if (!BackgroundFetch) return;

    const taskDefinition = this.taskDefinitions.get(taskName);
    if (!taskDefinition) {
      throw new Error(`Task ${taskName} not registered`);
    }

    try {
      await BackgroundFetch.registerTaskAsync(taskName, {
        minimumInterval: options.minimumInterval ? options.minimumInterval / 1000 : 900,
        stopOnTerminate: false,
        startOnBoot: true,
        requiredNetworkType: options.requiredNetworkType === 'wifi' ? BackgroundFetch.NetworkType.WiFi :
          options.requiredNetworkType === 'cellular' ? BackgroundFetch.NetworkType.Cellular :
          BackgroundFetch.NetworkType.Any,
        requiresCharging: options.requiresCharging ?? false,
        requiresDeviceIdle: options.requiresDeviceIdle ?? false,
      });
    } catch (error) {
      console.error(`Failed to schedule task ${taskName}:`, error);
      throw error;
    }
  }

  async cancelScheduledTask(taskName: string): Promise<void> {
    if (!BackgroundFetch) return;
    try {
      await BackgroundFetch.unregisterTaskAsync(taskName);
    } catch (error) {
      console.error(`Failed to cancel task ${taskName}:`, error);
    }
  }

  async runTaskImmediately(taskName: string): Promise<void> {
    const taskDefinition = this.taskDefinitions.get(taskName);
    if (!taskDefinition) {
      throw new Error(`Task ${taskName} not registered`);
    }
    await taskDefinition.function();
  }

  async isTaskRegistered(taskName: string): Promise<boolean> {
    if (!TaskManager) return false;
    return this.taskDefinitions.has(taskName) || (await TaskManager.getTaskOptionsAsync(taskName)) !== null;
  }

  async getRegisteredTasks(): Promise<string[]> {
    if (!TaskManager) return [];
    return Array.from(this.taskDefinitions.keys());
  }

  defineTask(definition: BackgroundTaskDefinition): void {
    this.taskDefinitions.set(definition.name, definition);
  }

  getTaskDefinition(name: string): BackgroundTaskDefinition | null {
    return this.taskDefinitions.get(name) ?? null;
  }
}