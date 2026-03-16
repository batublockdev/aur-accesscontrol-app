import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function PendingGuardians({ onResend }) {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Cuenta pendiente</Text>

            <Text style={styles.message}>
                Tu cuenta aún no está activa. Los guardianes todavía no han firmado la
                solicitud.
            </Text>

            <TouchableOpacity style={styles.button} onPress={onResend}>
                <Text style={styles.buttonText}>Enviar de nuevo</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 24,
    },

    title: {
        fontSize: 22,
        fontWeight: "600",
        marginBottom: 10,
    },

    message: {
        fontSize: 16,
        textAlign: "center",
        color: "#555",
        marginBottom: 25,
    },

    button: {
        backgroundColor: "#2563eb",
        paddingVertical: 12,
        paddingHorizontal: 30,
        borderRadius: 10,
    },

    buttonText: {
        color: "white",
        fontSize: 16,
        fontWeight: "600",
    },
});
