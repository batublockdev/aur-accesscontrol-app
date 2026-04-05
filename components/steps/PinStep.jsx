import { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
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

    const inputRef = useRef(null);
    useEffect(() => {
        const timeout = setTimeout(() => {
            inputRef.current?.focus();
        }, 150);

        return () => clearTimeout(timeout);
    }, []);
    const remove = () => {
        setValue(prev => prev.slice(0, -1));
        clearExternalError?.();
    };

    return (
        <TouchableOpacity
            activeOpacity={1}
            style={{ flex: 1 }}
            onPress={() => inputRef.current?.focus()}
        >
            <View style={styles.container}>
                <Text style={styles.title}>{title}</Text>

                {subtitle ? (
                    <Text style={styles.subtitle}>{subtitle}</Text>
                ) : null}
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
                                accessible={true} // Each box can be read if needed
                        accessibilityLabel={`Dígito ${i + 1}`}
                        accessibilityHint={
                            isActive
                                ? "Ingresa el PIN aquí"
                                : undefined
                        }
                            >
                                <Text style={styles.codeText}>
                                    {isFilled ? "•" : ""}
                                </Text>
                            </View>
                        );
                    })}
                </View>

                {error ? <Text style={styles.error}>{error}</Text> : null}

                <TextInput ref={inputRef}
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
                                accessible={true} // Mark hidden input accessible
            accessibilityLabel="Entrada de PIN"
            accessibilityHint="Escribe el PIN que recibiste"

                />
            </View>
        </TouchableOpacity>

    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#0B0B0B",
        paddingHorizontal: 24,
        justifyContent: "center",
        paddingBottom: 100,
    },

    title: {
        color: "#FFFFFF",
        fontSize: 26,
        fontWeight: "600",
        marginBottom: 10,
        textAlign: "center",
    },

    subtitle: {
        color: "#A0A0A0",
        fontSize: 14,
        textAlign: "center",
        marginBottom: 30,
    },

    codeRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 20,
    },

    codeBox: {
        width: 50,
        height: 60,
        borderRadius: 16,
        backgroundColor: "#1A1A1A",
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#2A2A2A",
    },

    codeBoxActive: {
        borderColor: "#00E705",
    },

    codeBoxFilled: {
        borderColor: "#00E705",
    },

    codeText: {
        color: "#FFFFFF",
        fontSize: 22,
        fontWeight: "600",
    },

    error: {
        color: "#FF4D4D",
        textAlign: "center",
        marginBottom: 10,
    },

    hiddenInput: {
        position: "absolute",
        width: "100%",
        height: "100%",
        opacity: 0.01, // 👈 NOT 0
    }
});
