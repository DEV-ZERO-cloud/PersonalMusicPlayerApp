export interface BackgroundTaskPort {
  registerTask(taskName: string, taskFunction: () => Promise<void>): Promise<void>;
  unregisterTask(taskName: string): Promise<void>;
  scheduleTask(taskName: string, options: BackgroundTaskScheduleOptions): Promise<void>;
  cancelScheduledTask(taskName: string): Promise<void>;
  runTaskImmediately(taskName: string): Promise<void>;
  isTaskRegistered(taskName: string): Promise<boolean>;
  getRegisteredTasks(): Promise<string[]>;
}

export interface BackgroundTaskScheduleOptions {
  minimumInterval?: number;
  earliestBeginTime?: Date;
  latestEndTime?: Date;
  repeats?: boolean;
  requiresCharging?: boolean;
  requiresDeviceIdle?: boolean;
  requiredNetworkType?: 'any' | 'wifi' | 'cellular';
}

export interface BackgroundTaskDefinition {
  name: string;
  function: () => Promise<void>;
  options?: BackgroundTaskScheduleOptions;
}

export interface BackgroundFetchResult {
  taskName: string;
  success: boolean;
  error?: string;
  data?: unknown;
}

export interface BackgroundTaskManager {
  defineTask(definition: BackgroundTaskDefinition): void;
  getTaskDefinition(name: string): BackgroundTaskDefinition | null;
}