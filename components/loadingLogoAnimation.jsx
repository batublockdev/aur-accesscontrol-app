import React, { useEffect } from "react";
import { Image, View } from "react-native";
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withTiming,
} from "react-native-reanimated";

const AnimatedImage = Animated.createAnimatedComponent(Image);

export default function Logo() {
    const scale = useSharedValue(1);
    const opacity = useSharedValue(0);

    useEffect(() => {
        // Fade in once
        opacity.value = withTiming(1, { duration: 800 });

        // Infinite smooth pulse
        scale.value = withRepeat(
            withTiming(1.12, {
                duration: 1200,
                easing: Easing.inOut(Easing.ease),
            }),
            -1, // infinite
            true // reverse
        );
    }, []);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
        opacity: opacity.value,
    }));

    return (
        <View
            style={{
                justifyContent: "center",
                alignItems: "center",
                backgroundColor: "#0b0b0b00",
            }}
        >
            <AnimatedImage
                source={require("@/assets/images/icon.png")}
                style={[
                    {
                        width: 220,
                        height: 280,
                        resizeMode: "contain",
                    },
                    animatedStyle,
                ]}
            />
        </View>
    );
}