import { useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

export default function NameStep({ onNext }) {
    const [name, setName] = useState("");
    const [isFocused, setIsFocused] = useState(false);
    return (
        <View style={styles.container}>
            <Text style={styles.title} accessibilityRole="header">
                ¿Cómo quieres que te llamemos?
            </Text>

            <Text style={styles.text}>
                Este nombre se usará para personalizar tu experiencia dentro de la app.
            </Text>

            <TextInput
                style={[
                    styles.input,
                    isFocused && styles.inputFocused
                ]}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                placeholder="Tu nombre"
                placeholderTextColor="#6B6B6B"
                value={name}
                onChangeText={setName}
                accessibilityLabel="Campo para escribir tu nombre"
            />

            <TouchableOpacity
                style={[styles.button, !name && styles.buttonDisabled]}
                onPress={() => onNext({ name })}
                disabled={!name}
                accessibilityRole="button"
                accessibilityLabel="Continuar"
                activeOpacity={0.85}
            >
                <Text style={styles.buttonText}>Continuar</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#0B0B0B",
        paddingHorizontal: 24,
        justifyContent: "center",
        paddingBottom: 180,
    },

    title: {
        color: "#FFFFFF",
        fontSize: 26,
        fontWeight: "600",
        lineHeight: 32,
        marginBottom: 10,
    },

    text: {
        color: "#A0A0A0",
        fontSize: 14,
        lineHeight: 20,
        marginBottom: 28,
    },

    input: {
        height: 56,
        borderRadius: 16,
        backgroundColor: "#1A1A1A",
        paddingHorizontal: 16,
        color: "#FFFFFF",
        fontSize: 16,
        marginBottom: 20,

        // subtle border (important detail)
        borderWidth: 1,
        borderColor: "#2A2A2A",
    },

    button: {
        backgroundColor: "#00E705", // YOUR GREEN
        height: 56,
        borderRadius: 28,
        justifyContent: "center",
        alignItems: "center",
    },

    buttonDisabled: {
        backgroundColor: "#2A2A2A",
    },

    buttonText: {
        color: "#0B0B0B",
        fontSize: 16,
        fontWeight: "600",
    },
    inputFocused: {
        borderColor: "#00E705",
    }
});