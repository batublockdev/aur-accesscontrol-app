import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function WelcomeStep({ onNext }) {
    return (
        <View style={styles.container}>
            <Text style={styles.title} accessibilityRole="header">
                Tu acceso seguro a Web3
            </Text>

            <Text style={styles.text}>
                Firma operaciones sin complicaciones. Tu cuenta siempre bajo tu control.
            </Text>

            <TouchableOpacity
                style={styles.button}
                onPress={onNext}
                accessibilityRole="button"
                accessibilityLabel="Comenzar configuración de cuenta"
            >
                <Text style={styles.buttonText}>Comenzar</Text>
            </TouchableOpacity>


        </View >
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
        marginBottom: 40,
        fontSize: 16,
        lineHeight: 22,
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
    buttonText: {
        color: "#6C63FF",
        fontWeight: "bold",
        fontSize: 16,
    },
    secondaryButton: {
        padding: 10,
    },
    secondaryText: {
        color: "white",
        fontSize: 15,
        textDecorationLine: "underline",
    },
});