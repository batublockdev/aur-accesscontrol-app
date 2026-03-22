import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function PendingGuardians({ onResend }) {
    return (
        <View style={styles.container}>

            {/* ICON */}
            <View style={styles.iconCircle}>
                <Text style={styles.icon}>⏳</Text>
            </View>

            {/* TITLE */}
            <Text style={styles.title}>Cuenta en proceso</Text>

            {/* MESSAGE */}
            <Text style={styles.message}>
                Tu cuenta aún no está activa porque los{" "}
                <Text style={styles.bold}>guardianes</Text> no han firmado la
                solicitud.
            </Text>

            <Text style={styles.subMessage}>
                Una vez todos firmen, tu cuenta estará lista para usarse.
            </Text>

            {/* ACTION */}
            <TouchableOpacity style={styles.primaryBtn} onPress={onResend}>
                <Text style={styles.primaryText}>Revisar o Enviar solicitud</Text>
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
        backgroundColor: "#1A1A1A",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 20,
        borderWidth: 1,
        borderColor: "#2A2A2A",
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
        lineHeight: 22,
        marginBottom: 10,
    },

    subMessage: {
        color: "#6B6B6B",
        fontSize: 13,
        textAlign: "center",
        marginBottom: 24,
    },

    bold: {
        color: "#FFFFFF",
        fontWeight: "600",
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
