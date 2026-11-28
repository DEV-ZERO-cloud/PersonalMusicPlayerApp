import { NotificationPort, MediaNotification, MediaSessionPlaybackState, MediaSessionMetadata, MediaSessionAction, ScheduledNotification, NotificationTrigger } from '../../application/ports/NotificationPort';

let Notifications: any;

try {
  Notifications = require('expo-notifications');
} catch (error) {
  console.warn('expo-notifications not available');
}

export class ExpoNotifications implements NotificationPort {
  private actionHandlers: Map<MediaSessionAction, () => Promise<void>> = new Map();
  private notificationId = 0;

  async showMediaNotification(notification: MediaNotification): Promise<void> {
    if (!Notifications) return;

    const actions = notification.actions.map((a) => ({
      action: a.action,
      title: a.label,
      icon: a.icon,
    }));

    await Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
      }),
    });

    await Notifications.scheduleNotificationAsync({
      content: {
        title: notification.title,
        body: notification.artist,
        data: {
          mediaNotification: true,
          playbackState: notification.playbackState,
          position: notification.position,
          duration: notification.duration,
        },
        categoryIdentifier: 'media-control',
      },
      trigger: null,
    });
  }

  async updateMediaNotification(notification: Partial<MediaNotification>): Promise<void> {
    if (!Notifications) return;
    await Notifications.dismissAllNotificationsAsync();
    if (notification.title || notification.artist) {
      await this.showMediaNotification({
        title: notification.title ?? '',
        artist: notification.artist ?? '',
        artwork: notification.artwork,
        playbackState: notification.playbackState ?? 'playing',
        position: notification.position ?? 0,
        duration: notification.duration ?? 0,
        actions: notification.actions ?? [],
      });
    }
  }

  async hideMediaNotification(): Promise<void> {
    if (!Notifications) return;
    await Notifications.dismissAllNotificationsAsync();
  }

  async setMediaSessionPlaybackState(state: MediaSessionPlaybackState): Promise<void> {
    if (!Notifications) return;

    try {
      await Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: false,
          shouldPlaySound: false,
          shouldSetBadge: false,
        }),
      });
    } catch (error) {
      console.error('Failed to set media session playback state:', error);
    }
  }

  async setMediaSessionMetadata(metadata: MediaSessionMetadata): Promise<void> {
    if (!Notifications) return;
    try {
    } catch (error) {
      console.error('Failed to set media session metadata:', error);
    }
  }

  async setMediaSessionActionHandler(action: MediaSessionAction, handler: () => Promise<void>): Promise<void> {
    this.actionHandlers.set(action, handler);
  }

  async requestNotificationPermission(): Promise<boolean> {
    if (!Notifications) return false;

    try {
      const { status } = await Notifications.requestPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Failed to request notification permission:', error);
      return false;
    }
  }

  async scheduleNotification(notification: ScheduledNotification): Promise<string> {
    if (!Notifications) return '';

    const id = `notif_${++this.notificationId}`;

    let trigger: any = null;
    if (notification.trigger.type === 'time') {
      trigger = { type: 'date', date: new Date(notification.trigger.timestamp) };
    } else if (notification.trigger.type === 'interval') {
      trigger = { type: 'interval', seconds: notification.trigger.intervalMs / 1000, repeats: notification.trigger.repeats };
    } else if (notification.trigger.type === 'daily') {
      trigger = {
        type: 'calendar',
        hour: notification.trigger.hour,
        minute: notification.trigger.minute,
        repeats: true,
      };
    } else if (notification.trigger.type === 'weekly') {
      trigger = {
        type: 'calendar',
        weekday: notification.trigger.dayOfWeek,
        hour: notification.trigger.hour,
        minute: notification.trigger.minute,
        repeats: true,
      };
    }

    await Notifications.scheduleNotificationAsync({
      identifier: id,
      content: {
        title: notification.title,
        body: notification.body,
        data: notification.data,
        sound: notification.sound,
        badge: notification.badge,
        categoryIdentifier: notification.categoryId,
      },
      trigger,
    });

    return id;
  }

  async cancelNotification(id: string): Promise<void> {
    if (!Notifications) return;
    await Notifications.cancelScheduledNotificationAsync(id);
  }

  async cancelAllNotifications(): Promise<void> {
    if (!Notifications) return;
    await Notifications.cancelAllScheduledNotificationsAsync();
  }

  async handleAction(action: MediaSessionAction): Promise<void> {
    const handler = this.actionHandlers.get(action);
    if (handler) {
      await handler();
    }
  }
}