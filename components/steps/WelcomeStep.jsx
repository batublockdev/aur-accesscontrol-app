import Logo from '@/components/loadingLogoAnimation';
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
export default function WelcomeStep({ onNext }) {
    const nexxt = async () => {
        onNext({ invitado: true })
    }

    return (
        <View style={styles.container}>
            <Logo />
            <Text style={styles.title} accessibilityRole="header">
                AUR puerta segura al mundo Web3
            </Text>

            <Text style={styles.text}>
                Firma operaciones y mantén el control total de tu cuenta.
            </Text>

            {/* Primary CTA */}
            <TouchableOpacity
                style={styles.button}
                onPress={onNext}
                accessibilityRole="button"
                accessibilityLabel="Comenzar configuración de cuenta"
                activeOpacity={0.85}
            >
                <Text style={styles.buttonText}>Comenzar</Text>
            </TouchableOpacity>

            {/* Secondary CTA */}
            <TouchableOpacity
                style={styles.secondaryButton}
                onPress={nexxt}
                accessibilityRole="button"
                accessibilityLabel="Entrar como invitado"
                activeOpacity={0.7}
            >
                <Text style={styles.secondaryButtonText}>Entrar como invitado</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#0B0B0B",
        paddingHorizontal: 24,
        justifyContent: "flex-end",
        paddingBottom: 100,
    },

    title: {
        color: "#FFFFFF",
        fontSize: 28,
        fontWeight: "600",
        lineHeight: 34,
        marginBottom: 12,
    },

    text: {
        color: "#A0A0A0",
        fontSize: 15,
        lineHeight: 22,
        marginBottom: 40,
    },

    button: {
        backgroundColor: "#00e705",
        height: 56,
        borderRadius: 28,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 12,
    },

    buttonText: {
        color: "#0B0B0B",
        fontSize: 16,
        fontWeight: "600",
    },

    secondaryButton: {
        height: 56,
        borderRadius: 28,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#1A1A1A", // subtle contrast
    },

    secondaryButtonText: {
        color: "#FFFFFF",
        fontSize: 15,
        fontWeight: "500",
    },
});