import OnboardingScreen from "@/components/onboarding";
import { Stack } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { useApp } from '../app/contextUser';
export default function RootContent() {
    useEffect(() => {
        checkOnboarding();
        //clearAllSecureData();
    }, []);
    const [loading, setLoading] = useState(true);
    const [token, setToken] = useState(null);
    const [Guess, Setguess] = useState(false);
    const { onboardingDone, setOnboardingDone } = useApp();
    const handleOnboardingFinished = async () => {
        await SecureStore.setItemAsync("onboarding_complexxxx1", "true");
        setOnboardingDone(true);

        // register push AFTER onboarding
        registerForPushNotificationsAsync()
            .then(token => console.log("📲 EXPO PUSH TOKEN:", token))
            .catch(err => console.log("❌ Push token error:", err));
    };
    const handleOnboardingFinishedx = async () => {
        console.log("Guess mode")
        await SecureStore.setItemAsync("guess", "true");
        setOnboardingDone(true);
        Setguess(true);

    };
    const checkOnboarding = async () => {
        const value = await SecureStore.getItemAsync("onboarding_complexxxx1");
        const value2 = await SecureStore.getItemAsync("guess");

        setOnboardingDone(value === "true" || value2 === "true");
        setLoading(false);
    };
    if (loading) {
        return (
            <View style={{ flex: 1, justifyContent: "center" }}>
                <ActivityIndicator size="large" />
            </View>
        );
    }
    return onboardingDone ? (
        <Stack screenOptions={{ headerShown: false }} />
    ) : (
        <OnboardingScreen onFinish={handleOnboardingFinished} onGuessMode={handleOnboardingFinishedx} />
    );
}