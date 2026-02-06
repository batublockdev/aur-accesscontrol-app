import { NotificationProvider } from '@/context/NotificationContext';
import * as Notifications from "expo-notifications";
import { Stack } from "expo-router";
import * as TaskManager from "expo-task-manager";
import 'react-native-reanimated';


Notifications.setNotificationHandler({
  handleNotification: async (): Promise<Notifications.NotificationBehavior> => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

const BACKGROUND_NOTIFICATION_TASK = "BACKGROUND-NOTIFICATION-TASK";

TaskManager.defineTask(
  BACKGROUND_NOTIFICATION_TASK,
  ({ data, error, executionInfo }: TaskManager.TaskManagerTaskBody) => {
    console.log("✅ Background notification received", {
      data,
      error,
      executionInfo,
    });

    return Promise.resolve();
  }
);


Notifications.registerTaskAsync(BACKGROUND_NOTIFICATION_TASK);
export default function RootLayout() {

  return (
    <NotificationProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </NotificationProvider>
  );
}
