import SafeScreen from "@/components/SafeScreen";
import { NotificationProvider } from '@/context/NotificationContext';
import * as Notifications from "expo-notifications";
import * as TaskManager from "expo-task-manager";
import "react-native-get-random-values";
import 'react-native-reanimated';
import { AppProvider } from "./contextUser";
// Optional but recommended for Stellar RN env
import { Buffer } from 'buffer';
global.Buffer = Buffer;

import 'expo-router/entry';

import RootContent from "@/app/RootContent";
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




  /*const clearAllSecureData = async () => {
    try {
      const keys = [
        "wallet_keystore",
        "public_key",
        "dataChangeSigner",
        "onboarding_complexxxx1",
      ];

      await Promise.all(
        keys.map((key) => SecureStore.deleteItemAsync(key))
      );

      console.log("✅ All secure data deleted");
    } catch (error) {
      console.error("❌ Error clearing secure data:", error);
    }
  };*/






  return (
    <NotificationProvider>
      <SafeScreen>
        <AppProvider>
          <RootContent />
        </AppProvider>
      </SafeScreen>
    </NotificationProvider>
  );
};

/*  
;*/


