import { useEffect, useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
export default function PinCodeInput({
    length = 4,
    mode = "verify",
    firstPin = "",
    onComplete,
    title = "Enter code",
    subtitle = "",

    // ⭐ NEW PROPS
    errorMessage = "",
    clearExternalError,
}) {
    const [value, setValue] = useState("");
    const [internalError, setInternalError] = useState("");

    const error = errorMessage || internalError;

    useEffect(() => {
        if (value.length === length) {
            if (mode === "confirm" && value !== firstPin) {
                setInternalError("Los PIN no coinciden");
                setTimeout(() => setValue(""), 400);
                return;
            }

            onComplete(value);
            setValue("");
        }
    }, [value]);



    const remove = () => {
        setValue(prev => prev.slice(0, -1));
        clearExternalError?.();
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>{title}</Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
            <View style={styles.codeRow}>
                {Array.from({ length }).map((_, i) => {
                    const isActive = value.length === i;
                    const isFilled = value[i];

                    return (
                        <View
                            key={i}
                            style={[
                                styles.codeBox,
                                isActive && styles.codeBoxActive,
                                isFilled && styles.codeBoxFilled
                            ]}
                        >
                            <Text style={styles.codeText}>
                                {isFilled ? "•" : ""}
                            </Text>
                        </View>
                    );
                })}
            </View>

            {error ? <Text style={styles.error}>{error}</Text> : null}
            <TextInput
                value={value}
                onChangeText={(text) => {
                    const cleaned = text.replace(/[^0-9]/g, "");
                    if (cleaned.length <= length) {
                        setValue(cleaned);
                        setInternalError("");
                        clearExternalError?.();
                    }
                }}

                keyboardType="number-pad"
                maxLength={length}
                autoFocus
                style={styles.hiddenInput}
            />

        </View>
    );
}

const ORANGE = "#FF8A00";

const styles = StyleSheet.create({
    container: {
        alignItems: "center",
        width: "100%",
        paddingTop: 20,

    },

    title: {
        color: "white",
        fontSize: 26,
        fontWeight: "500",
        marginBottom: 8,
        letterSpacing: 0.5,
    },

    subtitle: {
        color: "rgba(255,255,255,0.85)",
        marginBottom: 30,
        textAlign: "center",
        fontSize: 15,
        paddingHorizontal: 20,
    },

    codeRow: {

        flexDirection: "row",
        gap: 16,
        marginBottom: 100,
    },

    codeBox: {
        width: 64,
        height: 64,
        borderRadius: 18,
        backgroundColor: "rgba(255,255,255,0.18)",
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.4)",
        justifyContent: "center",
        alignItems: "center",
    },

    codeBoxActive: {
        backgroundColor: "rgba(255,255,255,0.35)",
        borderColor: "white",
        transform: [{ scale: 1.05 }],
    },

    codeBoxFilled: {
        borderColor: "white",
    },

    codeText: {
        color: "white",
        fontSize: 32,
        fontWeight: "400",
    },

    error: {
        color: "#FFD6D6",
        marginBottom: 12,
        fontSize: 14,
    },

    hiddenInput: {
        position: "absolute",
        opacity: 0,
    },
});
