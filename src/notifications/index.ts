import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import type { ReminderSettings } from '../utils/types';

// ─── Configure Notification Handler ──────────────────────────────────────────

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

// ─── Request Permissions ──────────────────────────────────────────────────────

export async function requestNotificationPermissions(): Promise<boolean> {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    console.warn('[Notifications] Permission not granted');
    return false;
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('health-reminders', {
      name: 'Health Reminders',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#3B82F6',
      sound: 'default',
    });
  }

  return true;
}

// ─── Schedule Glucose Reminder ─────────────────────────────────────────────────

export async function scheduleGlucoseReminders(intervalHours: number): Promise<void> {
  // Cancel existing glucose reminders
  await cancelNotificationsByPrefix('glucose_');

  const identifier = await Notifications.scheduleNotificationAsync({
    identifier: `glucose_reminder`,
    content: {
      title: '🩸 Time to Check Your Glucose',
      body: 'Log your blood sugar reading to stay on track.',
      data: { type: 'glucose_reminder' },
      sound: 'default',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: intervalHours * 3600,
      repeats: true,
    },
  });
}

// ─── Schedule Insulin Reminders ────────────────────────────────────────────────

export async function scheduleInsulinReminders(times: string[]): Promise<void> {
  await cancelNotificationsByPrefix('insulin_');

  for (const time of times) {
    const [hourStr, minuteStr] = time.split(':');
    const hour = parseInt(hourStr, 10);
    const minute = parseInt(minuteStr, 10);

    await Notifications.scheduleNotificationAsync({
      identifier: `insulin_${time}`,
      content: {
        title: '💉 Insulin Reminder',
        body: `Time for your ${hour < 12 ? 'morning' : 'evening'} insulin dose.`,
        data: { type: 'insulin_reminder', time },
        sound: 'default',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
      },
    });
  }
}

// ─── Schedule Water Reminders ─────────────────────────────────────────────────

export async function scheduleWaterReminders(intervalHours: number): Promise<void> {
  await cancelNotificationsByPrefix('water_');

  await Notifications.scheduleNotificationAsync({
    identifier: 'water_reminder',
    content: {
      title: '💧 Stay Hydrated!',
      body: "Don't forget to drink water. Good hydration helps manage blood sugar.",
      data: { type: 'water_reminder' },
      sound: 'default',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: intervalHours * 3600,
      repeats: true,
    },
  });
}

// ─── Apply All Reminder Settings ──────────────────────────────────────────────

export async function applyReminderSettings(settings: ReminderSettings): Promise<void> {
  if (settings.glucoseReminders) {
    await scheduleGlucoseReminders(settings.glucoseIntervalHours);
  } else {
    await cancelNotificationsByPrefix('glucose_');
  }

  if (settings.insulinReminders) {
    await scheduleInsulinReminders(settings.insulinTimes);
  } else {
    await cancelNotificationsByPrefix('insulin_');
  }

  if (settings.waterReminders) {
    await scheduleWaterReminders(settings.waterIntervalHours);
  } else {
    await cancelNotificationsByPrefix('water_');
  }
}

// ─── Cancel Helpers ───────────────────────────────────────────────────────────

async function cancelNotificationsByPrefix(prefix: string): Promise<void> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const toCancel = scheduled.filter((n) => n.identifier.startsWith(prefix));
  await Promise.all(toCancel.map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)));
}

export async function cancelAllNotifications(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

// ─── Send Immediate Notification ─────────────────────────────────────────────

export async function sendImmediateNotification(
  title: string,
  body: string,
  data?: Record<string, unknown>,
): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: { title, body, data, sound: 'default' },
    trigger: null,
  });
}

// ─── Notification Listener ────────────────────────────────────────────────────

export function addNotificationReceivedListener(
  callback: (notification: Notifications.Notification) => void,
): Notifications.Subscription {
  return Notifications.addNotificationReceivedListener(callback);
}

export function addNotificationResponseListener(
  callback: (response: Notifications.NotificationResponse) => void,
): Notifications.Subscription {
  return Notifications.addNotificationResponseReceivedListener(callback);
}
