import { Platform } from 'react-native';
import type { ReminderSettings } from '@/domain/types';

const REMINDER_STORAGE_TAG = 'inner-weather-daily-checkin';

export interface ReminderResult {
  ok: boolean;
  message?: string;
}

/**
 * Safely schedules or cancels the optional local daily check-in reminder.
 * Gracefully degrades on web or environments where notifications are unavailable.
 */
export async function syncDailyReminder(settings: ReminderSettings): Promise<ReminderResult> {
  if (Platform.OS === 'web') {
    return {
      ok: false,
      message: 'Daily notifications are available in the mobile app (iOS / Android).',
    };
  }

  try {
    const Notifications = await import('expo-notifications');

    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
      }),
    });

    // Clear previous Inner Weather reminders first
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    for (const item of scheduled) {
      if (item.content.data?.tag === REMINDER_STORAGE_TAG) {
        await Notifications.cancelScheduledNotificationAsync(item.identifier);
      }
    }

    if (!settings.enabled) {
      return { ok: true };
    }

    const current = await Notifications.getPermissionsAsync();
    let finalStatus = current.status;
    if (finalStatus !== 'granted') {
      const requested = await Notifications.requestPermissionsAsync();
      finalStatus = requested.status;
    }

    if (finalStatus !== 'granted') {
      return {
        ok: false,
        message: 'Notification permission was not granted. You can enable it in device settings.',
      };
    }

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('daily-checkin', {
        name: 'Daily Check-In',
        importance: Notifications.AndroidImportance.DEFAULT,
        sound: null,
        vibrationPattern: [0, 120],
      });
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'How is your inner weather?',
        body: 'Take a quiet minute to check in with yourself today.',
        data: { tag: REMINDER_STORAGE_TAG, route: '/check-in' },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: settings.hour,
        minute: settings.minute,
        channelId: Platform.OS === 'android' ? 'daily-checkin' : undefined,
      },
    });

    return { ok: true };
  } catch {
    return {
      ok: false,
      message: 'Could not schedule reminder in this environment.',
    };
  }
}
