import { useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

export default function NameStep({ onNext }) {
    const [name, setName] = useState("");

    return (
        <View style={styles.container}>
            <Text style={styles.title} accessibilityRole="header">
                ¿Cómo te llamas?
            </Text>

            <Text style={styles.text}>
                Este nombre se usará para personalizar tu experiencia en la app.
            </Text>

            <TextInput
                style={styles.input}
                placeholder="Tu nombre"
                placeholderTextColor="#aaa"
                value={name}
                onChangeText={setName}
                accessibilityLabel="Campo para escribir tu nombre"
            />

            <TouchableOpacity
                style={[styles.button, !name && styles.buttonDisabled]}
                onPress={() => onNext({ name: name })}
                disabled={!name}
                accessibilityRole="button"
                accessibilityLabel="Continuar"
            >
                <Text style={styles.buttonText}>Continuar</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: "center",
        paddingHorizontal: 24,
    },
    title: {
        fontSize: 26,
        color: "white",
        fontWeight: "bold",
        marginBottom: 12,
        textAlign: "center",
    },
    text: {
        color: "white",
        textAlign: "center",
        marginBottom: 30,
        fontSize: 16,
        lineHeight: 22,
    },
    input: {
        width: "100%",
        backgroundColor: "white",
        borderRadius: 12,
        paddingVertical: 14,
        paddingHorizontal: 16,
        fontSize: 16,
        marginBottom: 30,
    },
    button: {
        backgroundColor: "white",
        paddingVertical: 16,
        paddingHorizontal: 32,
        borderRadius: 12,
        marginBottom: 20,
        minWidth: 200,
        alignItems: "center",
    },
    buttonDisabled: {
        opacity: 0.5,
    },
    buttonText: {
        color: "#6C63FF",
        fontWeight: "bold",
        fontSize: 16,
    },
});
