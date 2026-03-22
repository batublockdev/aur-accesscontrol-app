import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function SystemError({ onRetry }) {
    return (
        <View style={styles.container}>

            {/* ICON */}
            <View style={styles.iconCircle}>
                <Text style={styles.icon}>⚠️</Text>
            </View>

            {/* TITLE */}
            <Text style={styles.title}>Houston, tenemos un problema</Text>

            {/* MESSAGE */}
            <Text style={styles.message}>
                No pudimos conectar con el sistema en este momento.
            </Text>

            <Text style={styles.subMessage}>
                Puede ser un error temporal (404 / servidor no disponible).
                Tus fondos están seguros.
            </Text>

            {/* ACTION */}
            <TouchableOpacity style={styles.primaryBtn} onPress={onRetry}>
                <Text style={styles.primaryText}>Reintentar</Text>
            </TouchableOpacity>

        </View>
    );
}
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#0B0B0B",
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 24,
    },

    iconCircle: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: "rgba(255,77,77,0.12)",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 20,
        borderWidth: 1,
        borderColor: "rgba(255,77,77,0.2)",
    },

    icon: {
        fontSize: 28,
        color: "#FFFFFF",
    },

    title: {
        color: "#FFFFFF",
        fontSize: 20,
        fontWeight: "600",
        marginBottom: 10,
        textAlign: "center",
    },

    message: {
        color: "#A0A0A0",
        fontSize: 14,
        textAlign: "center",
        marginBottom: 6,
    },

    subMessage: {
        color: "#6B6B6B",
        fontSize: 13,
        textAlign: "center",
        marginBottom: 24,
    },

    primaryBtn: {
        backgroundColor: "#00E705",
        paddingVertical: 14,
        paddingHorizontal: 28,
        borderRadius: 28,
    },

    primaryText: {
        color: "#0B0B0B",
        fontWeight: "600",
        fontSize: 15,
    },
});