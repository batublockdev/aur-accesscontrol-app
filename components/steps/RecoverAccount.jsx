import { useState } from "react";
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

export default function AccountRecoveryStep({ onNext }) {
    const [mode, setMode] = useState("choose"); // "choose" | "secret" | "loading" | "result"
    const [secretKey, setSecretKey] = useState("");
    const [resultMessage, setResultMessage] = useState("");
    const [isSuccess, setIsSuccess] = useState(false);
    const onRecoverWithGuardian = () => {
        // ← implement guardian recovery flow here
        /*console.log("Guardian recovery selected", secret);
                const { publicKey, keystore, id_app, secrect } = await executionImport(keyPr, pin);
        console.log("id_app:", id_app);
        console.log("Public Key:", publicKey);
        savePrivateKey(keystore);*/
        onNext({}, { recoveryMethod: "guardian" });

    }
    const onRecoverWithSecret = async (secret) => {
        // ← implement secret key recovery logic here
        // For demo, let's assume any "G..." or "S..." string is valid
        onNext({ secret }, { recoveryMethod: "secret" });
    }
    const handleRecoverSecret = async () => {
        if (!secretKey.trim()) return;

        setMode("loading");

        try {
            // ← Call your real recovery logic here
            const success = await onRecoverWithSecret(secretKey.trim());

            setIsSuccess(success);
            setResultMessage(
                success
                    ? "¡Cuenta recuperada exitosamente!"
                    : "Clave secreta inválida. Inténtalo de nuevo."
            );
        } catch (err) {
            setIsSuccess(false);
            setResultMessage("Error al recuperar la cuenta. Intenta nuevamente.");
        } finally {
            setMode("result");
        }
    };

    const reset = () => {
        setMode("choose");
        setSecretKey("");
        setResultMessage("");
        setIsSuccess(false);
    };

    return (
        <View style={styles.container}>
            {mode === "choose" && (
                <>
                    <Text style={styles.title}>Recupera tu cuenta</Text>

                    <Text style={styles.subtitle}>
                        Elige cómo quieres acceder nuevamente
                    </Text>

                    <TouchableOpacity
                        style={styles.optionButton}
                        onPress={() => setMode("secret")}
                    >
                        <Text style={styles.optionText}>Clave secreta</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.optionButton}
                        onPress={onRecoverWithGuardian}
                    >
                        <Text style={styles.optionText}>Usar guardián</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.backLink} onPress={reset}>
                        <Text style={styles.backText}>Volver</Text>
                    </TouchableOpacity>
                </>
            )}

            {mode === "secret" && (
                <>
                    <Text style={styles.title}>Clave secreta</Text>

                    <Text style={styles.subtitle}>
                        Ingresa tu clave secreta para recuperar el acceso a tu cuenta.
                    </Text>

                    <TextInput
                        style={styles.input}
                        value={secretKey}
                        onChangeText={setSecretKey}
                        placeholder="Clave secreta (S...)"
                        placeholderTextColor="#6B6B6B"
                        secureTextEntry
                        autoCapitalize="none"
                        autoCorrect={false}
                    />

                    <TouchableOpacity
                        style={[
                            styles.button,
                            !secretKey.trim() && styles.buttonDisabled,
                        ]}
                        onPress={handleRecoverSecret}
                        disabled={!secretKey.trim()}
                    >
                        <Text style={styles.buttonText}>Recuperar cuenta</Text>
                    </TouchableOpacity>

                    <TouchableOpacity onPress={reset}>
                        <Text style={styles.backText}>Cancelar</Text>
                    </TouchableOpacity>
                </>
            )}

            {mode === "loading" && (
                <View style={styles.centerContent}>
                    <ActivityIndicator size="large" color="#00E705" />
                    <Text style={styles.loadingText}>Verificando información...</Text>
                </View>
            )}

            {mode === "result" && (
                <>
                    <Text
                        style={[
                            styles.resultTitle,
                            isSuccess ? styles.success : styles.error,
                        ]}
                    >
                        {isSuccess ? "Acceso recuperado" : "Error"}
                    </Text>

                    <Text style={styles.resultMessage}>{resultMessage}</Text>

                    <TouchableOpacity
                        style={styles.button}
                        onPress={isSuccess ? onNext : reset}
                    >
                        <Text style={styles.buttonText}>
                            {isSuccess ? "Continuar" : "Intentar de nuevo"}
                        </Text>
                    </TouchableOpacity>
                </>
            )}
        </View>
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
    },

    subtitle: {
        color: "#A0A0A0",
        fontSize: 14,
        marginBottom: 28,
    },

    input: {
        height: 56,
        borderRadius: 16,
        backgroundColor: "#1A1A1A",
        paddingHorizontal: 16,
        color: "#FFFFFF",
        fontSize: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: "#2A2A2A",
    },

    button: {
        backgroundColor: "#00E705",
        height: 56,
        borderRadius: 28,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 16,
    },

    buttonDisabled: {
        backgroundColor: "#2A2A2A",
    },

    buttonText: {
        color: "#0B0B0B",
        fontSize: 16,
        fontWeight: "600",
    },

    optionButton: {
        height: 56,
        borderRadius: 16,
        backgroundColor: "#1A1A1A",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 12,
        borderWidth: 1,
        borderColor: "#2A2A2A",
    },

    optionText: {
        color: "#FFFFFF",
        fontSize: 15,
        fontWeight: "500",
    },

    backLink: {
        marginTop: 12,
        alignItems: "center",
    },

    backText: {
        color: "#A0A0A0",
        fontSize: 14,
    },

    centerContent: {
        alignItems: "center",
    },

    loadingText: {
        marginTop: 12,
        color: "#A0A0A0",
    },

    resultTitle: {
        fontSize: 24,
        fontWeight: "600",
        marginBottom: 12,
        textAlign: "center",
    },

    success: {
        color: "#00E705",
    },

    error: {
        color: "#FF4D4D",
    },

    resultMessage: {
        color: "#A0A0A0",
        fontSize: 14,
        textAlign: "center",
        marginBottom: 24,
    },
});