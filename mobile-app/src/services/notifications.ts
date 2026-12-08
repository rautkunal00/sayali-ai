import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { AndroidImportance } from 'expo-notifications';

export class NotificationService {
  private expoPushToken: string | null = null;

  async registerForPushNotificationsAsync(): Promise<string | undefined> {
    let token;

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'Default',
        importance: AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7F',
      });
    }

    const { status: existingStatus } = await Notifications.requestPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      return undefined;
    }

    try {
      const pushTokenString = (await Notifications.getExpoPushTokenAsync()).data;
      token = pushTokenString;
      this.expoPushToken = token;
    } catch (e) {
      console.error('Error getting push token:', e);
    }

    return token;
  }

  async sendTaskNotification(title: string, body: string): Promise<void> {
    if (!this.expoPushToken) {
      await this.registerForPushNotificationsAsync();
    }

    if (this.expoPushToken) {
      try {
        await Notifications.scheduleNotificationAsync({
          content: {
            title,
            body,
          },
          trigger: null,
        });
      } catch (e) {
        console.error('Error sending notification:', e);
      }
    }
  }

  async sendApprovalRequest(taskId: string, taskName: string): Promise<void> {
    await this.sendTaskNotification(
      'Task Requires Approval',
      `${taskName} (${taskId}) needs your approval`
    );
  }
}

export const notificationService = new NotificationService();