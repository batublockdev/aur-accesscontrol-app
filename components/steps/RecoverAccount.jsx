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
                    <Text style={styles.title}>Ya tienes cuenta</Text>

                    <Text style={styles.subtitle}>
                        ¿Cómo deseas recuperarla?
                    </Text>

                    <TouchableOpacity
                        style={styles.optionButton}
                        onPress={() => setMode("secret")}
                    >
                        <Text style={styles.optionText}>Con mi clave secreta</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.optionButton, styles.optionButtonGuardian]}
                        onPress={onRecoverWithGuardian}
                    >
                        <Text style={styles.optionText}>Con mi guardián</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.backLink} onPress={reset}>
                        <Text style={styles.backText}>Volver</Text>
                    </TouchableOpacity>
                </>
            )}

            {mode === "secret" && (
                <>
                    <Text style={styles.title}>Recuperar con clave secreta</Text>
                    <Text style={styles.subtitle}>
                        Ingresa tu clave secreta para recuperar tu cuenta
                    </Text>

                    <TextInput
                        style={styles.input}
                        value={secretKey}
                        onChangeText={setSecretKey}
                        placeholder="Clave secreta (G... o S...)"
                        placeholderTextColor="rgba(255,255,255,0.5)"
                        secureTextEntry
                        autoCapitalize="none"
                        autoCorrect={false}
                        autoFocus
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
                    <ActivityIndicator size="large" color="#FF8A00" />
                    <Text style={styles.loadingText}>Verificando clave...</Text>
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
                        {isSuccess ? "¡Éxito!" : "Error"}
                    </Text>

                    <Text style={styles.resultMessage}>{resultMessage}</Text>

                    {isSuccess ? (
                        <TouchableOpacity style={styles.button} onPress={() => { /* maybe go to home or next step */ }}>
                            <Text style={styles.buttonText}>Continuar</Text>
                        </TouchableOpacity>
                    ) : (
                        <TouchableOpacity style={styles.button} onPress={reset}>
                            <Text style={styles.buttonText}>Intentar de nuevo</Text>
                        </TouchableOpacity>
                    )}
                </>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: "center",
        paddingHorizontal: 24,
        width: "100%",
    },
    title: {
        fontSize: 26,
        color: "white",
        fontWeight: "bold",
        marginBottom: 12,
        textAlign: "center",
    },
    subtitle: {
        color: "rgba(255,255,255,0.85)",
        fontSize: 16,
        textAlign: "center",
        marginBottom: 32,
        lineHeight: 22,
    },
    optionButton: {
        backgroundColor: "rgba(255,255,255,0.12)",
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.3)",
        borderRadius: 16,
        paddingVertical: 20,
        paddingHorizontal: 24,
        width: "100%",
        alignItems: "center",
        marginBottom: 16,
    },
    optionButtonGuardian: {
        backgroundColor: "rgba(108,99,255,0.18)",
        borderColor: "#6C63FF",
    },
    optionText: {
        color: "white",
        fontSize: 18,
        fontWeight: "600",
    },
    input: {
        backgroundColor: "rgba(255,255,255,0.1)",
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.3)",
        borderRadius: 12,
        padding: 16,
        color: "white",
        fontSize: 16,
        width: "100%",
        marginBottom: 24,
    },
    button: {
        backgroundColor: "#FF8A00", // ← your orange accent
        paddingVertical: 16,
        paddingHorizontal: 40,
        borderRadius: 12,
        alignItems: "center",
        width: "100%",
        marginBottom: 16,
    },
    buttonDisabled: {
        opacity: 0.5,
    },
    buttonText: {
        color: "white",
        fontSize: 16,
        fontWeight: "bold",
    },
    backLink: {
        marginTop: 16,
    },
    backText: {
        color: "rgba(255,255,255,0.7)",
        fontSize: 15,
        textDecorationLine: "underline",
    },
    centerContent: {
        alignItems: "center",
        justifyContent: "center",
        minHeight: 200,
    },
    loadingText: {
        color: "white",
        marginTop: 20,
        fontSize: 16,
    },
    resultTitle: {
        fontSize: 28,
        fontWeight: "bold",
        marginBottom: 16,
        textAlign: "center",
    },
    success: {
        color: "#4CAF50",
    },
    error: {
        color: "#FF6B6B",
    },
    resultMessage: {
        color: "white",
        fontSize: 16,
        textAlign: "center",
        marginBottom: 32,
        lineHeight: 24,
    },
});