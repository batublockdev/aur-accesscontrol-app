import { useState } from "react";
import {
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";
export default function WhatsAppStep({ onNext, onBack }) {
    const [phone, setPhone] = useState("");
    const [sent, setSent] = useState(false);
    const [loading, setLoading] = useState(false);

    const sendRequest = async () => {
        try {
            setLoading(true);

            const res = await fetch("https://aur-api-production.up.railway.app/request-verification", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contact: phone,
                    type: "phone",
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                alert(data.error || "Error enviando solicitud");
                return;
            }

            setSent(true);

        } catch (err) {
            console.log(err);
            alert("Error de conexión");
        } finally {
            setLoading(false);
        }
    };

    const checkStatus = async () => {
        try {
            setLoading(true);

            const res = await fetch("https://aur-api-production.up.railway.app/check-verification", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ contact: phone }),
            });

            const data = await res.json();

            if (data.verified) {
                const dbUser = data.user || {};

                onNext(
                    { phone, verification: true },
                    dbUser
                );
            } else {
                alert("Aún no has confirmado en WhatsApp");
            }

        } catch (err) {
            console.log(err);
            alert("Error verificando estado");
        } finally {
            setLoading(false);
        }
    };

    const changeNumber = () => {
        setSent(false);
    };

    return (

        <View style={styles.container}>
            <Text style={styles.title}>Confirma tu WhatsApp</Text>

            {!sent ? (
                <>
                    <TextInput
                        placeholder="Número de WhatsApp"
                        placeholderTextColor="#6B6B6B"
                        value={phone}
                        onChangeText={setPhone}
                        style={styles.input}
                        keyboardType="phone-pad"
                    />

                    <TouchableOpacity style={styles.button} onPress={sendRequest}>
                        <Text style={styles.buttonText}>
                            {loading ? "Enviando..." : "Confirmar en WhatsApp"}
                        </Text>
                    </TouchableOpacity>
                </>
            ) : (
                <>
                    <Text style={styles.paragraph}>
                        Enviamos un mensaje de verificación a:
                    </Text>

                    <Text style={styles.phone}>{phone}</Text>

                    <Text style={styles.paragraph}>
                        Ve a WhatsApp y confirma el mensaje.
                    </Text>

                    <TouchableOpacity style={styles.button} onPress={checkStatus}>
                        <Text style={styles.buttonText}>
                            {loading ? "Verificando..." : "Ya confirmé"}
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.secondaryButton} onPress={changeNumber}>
                        <Text style={styles.secondaryText}>Cambiar número</Text>
                    </TouchableOpacity>

                    {onBack && (
                        <TouchableOpacity style={styles.secondaryButton} onPress={onBack}>
                            <Text style={styles.secondaryText}>Volver</Text>
                        </TouchableOpacity>
                    )}
                </>
            )}
        </View>

    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 24,
        justifyContent: "center",
        paddingBottom: 100, // 👈 important for keyboard space
    },

    title: {
        color: "#FFFFFF",
        fontSize: 26,
        fontWeight: "600",
        marginBottom: 20,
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

    buttonText: {
        color: "#0B0B0B",
        fontSize: 16,
        fontWeight: "600",
    },

    paragraph: {
        color: "#A0A0A0",
        fontSize: 14,
        marginBottom: 10,
        textAlign: "center",
    },

    phone: {
        color: "#FFFFFF",
        fontSize: 18,
        fontWeight: "600",
        textAlign: "center",
        marginBottom: 16,
    },

    secondaryButton: {
        marginTop: 8,
        alignItems: "center",
    },

    secondaryText: {
        color: "#A0A0A0",
        fontSize: 14,
    },
});
