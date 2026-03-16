import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function StepsIndicator({
    totalSteps,
    currentStep,
}) {
    const insets = useSafeAreaInsets();

    return (
        <View style={[styles.container, { top: insets.top + 12 }]}>
            {Array.from({ length: totalSteps }).map((_, index) => {
                const isActive = index <= currentStep;

                return (
                    <View
                        key={index}
                        style={[
                            styles.step,
                            isActive && styles.activeStep,
                        ]}
                    />
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: "absolute",
        left: 0,
        right: 0,
        flexDirection: "row",
        justifyContent: "center",
        gap: 8,
        zIndex: 10,
    },

    step: {
        width: 28,
        height: 4,
        backgroundColor: "rgba(255,255,255,0.3)",
        borderRadius: 4,
    },

    activeStep: {
        backgroundColor: "#FFFFFF",
    },
});
