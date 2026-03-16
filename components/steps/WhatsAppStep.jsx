import { useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

export default function WhatsAppStep({ onNext, onBack }) {
    const [phone, setPhone] = useState("");
    const [sent, setSent] = useState(false);
    const [loading, setLoading] = useState(false);

    const sendRequest = async () => {
        try {
            setLoading(true);

            const res = await fetch("https://inez-appealable-lilly.ngrok-free.dev/request-verification", {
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

            const res = await fetch("https://inez-appealable-lilly.ngrok-free.dev/check-verification", {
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
        <View>
            <Text style={styles.title}>Confirma tu WhatsApp</Text>

            {!sent ? (
                <>
                    <TextInput
                        placeholder="Número de WhatsApp"
                        placeholderTextColor="#ddd"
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
    title: {
        color: "white",
        fontSize: 22,
        marginBottom: 20,
        textAlign: "center",
    },
    paragraph: {
        color: "#ddd",
        marginBottom: 10,
        textAlign: "center",
    },
    phone: {
        color: "white",
        fontSize: 18,
        fontWeight: "bold",
        marginBottom: 16,
        textAlign: "center",
    },
    input: {
        backgroundColor: "rgba(255,255,255,0.15)",
        padding: 16,
        borderRadius: 10,
        color: "white",
        marginBottom: 16,
    },
    button: {
        backgroundColor: "white",
        padding: 16,
        borderRadius: 10,
        marginBottom: 12,
    },
    buttonText: {
        textAlign: "center",
        color: "#6C63FF",
        fontWeight: "bold",
    },
    secondaryButton: {
        padding: 10,
    },
    secondaryText: {
        color: "white",
        textAlign: "center",
        textDecorationLine: "underline",
    },
});
