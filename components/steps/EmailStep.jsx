import { useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

export default function EmailStep({ onNext }) {
    const [email, setEmail] = useState("");
    const [codeSent, setCodeSent] = useState(false);
    const [code, setCode] = useState("");

    const sendCode = () => setCodeSent(true);
    const verifyCode = () => onNext({ email });

    return (
        <View>
            <Text style={styles.title}>Agrega tu correo</Text>

            {!codeSent ? (
                <>
                    <TextInput
                        placeholder="Correo electrónico"
                        placeholderTextColor="#ddd"
                        value={email}
                        onChangeText={setEmail}
                        style={styles.input}
                    />
                    <TouchableOpacity style={styles.button} onPress={sendCode}>
                        <Text style={styles.buttonText}>Enviar código</Text>
                    </TouchableOpacity>
                </>
            ) : (
                <>
                    <TextInput
                        placeholder="Código"
                        placeholderTextColor="#ddd"
                        value={code}
                        onChangeText={setCode}
                        style={styles.input}
                    />
                    <TouchableOpacity style={styles.button} onPress={verifyCode}>
                        <Text style={styles.buttonText}>Verificar</Text>
                    </TouchableOpacity>
                </>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    title: { color: "white", fontSize: 22, marginBottom: 20 },
    input: {
        backgroundColor: "rgba(255,255,255,0.15)",
        padding: 16,
        borderRadius: 10,
        color: "white",
        marginBottom: 16,
    },
    button: { backgroundColor: "white", padding: 16, borderRadius: 10 },
    buttonText: { textAlign: "center", color: "#6C63FF", fontWeight: "bold" },
});
