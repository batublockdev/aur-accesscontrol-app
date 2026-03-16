import SafeScreen from "@/components/SafeScreen";
import { NotificationProvider } from '@/context/NotificationContext';
import * as Notifications from "expo-notifications";
import { Stack } from "expo-router";
import * as SecureStore from "expo-secure-store";
import * as TaskManager from "expo-task-manager";
import { useEffect, useState } from "react";
import "react-native-get-random-values";
import 'react-native-reanimated';
import { AppProvider } from "./contextUser";
// Optional but recommended for Stellar RN env
import { Buffer } from 'buffer';
global.Buffer = Buffer;

import { registerForPushNotificationsAsync } from "@/utils/registerForPushNotificationsAsync";
import 'expo-router/entry';
import { ActivityIndicator, View } from "react-native";

import OnboardingScreen from "@/components/onboarding";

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
  const [loading, setLoading] = useState(true);
  const [onboardingDone, setOnboardingDone] = useState(false);
  const [token, setToken] = useState(null);

  useEffect(() => {
    checkOnboarding();
  }, []);

  const checkOnboarding = async () => {
    const value = await SecureStore.getItemAsync("onboarding_complexxxx1");
    setOnboardingDone(value === "true");
    setLoading(false);
  };

  const handleOnboardingFinished = async () => {
    await SecureStore.setItemAsync("onboarding_complexxxx1", "true");
    setOnboardingDone(true);

    // register push AFTER onboarding
    registerForPushNotificationsAsync()
      .then(token => console.log("📲 EXPO PUSH TOKEN:", token))
      .catch(err => console.log("❌ Push token error:", err));
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NotificationProvider>
      <SafeScreen>
        < AppProvider>
          {onboardingDone ? (
            <Stack screenOptions={{ headerShown: false }} />
          ) : (
            <OnboardingScreen onFinish={handleOnboardingFinished} />
          )}
        </AppProvider>
      </SafeScreen>
    </NotificationProvider>
  );
};
/*  
;*/


