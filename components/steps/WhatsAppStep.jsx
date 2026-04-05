import { useEffect, useState } from "react";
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
const [step, setStep] = useState(1)
const [confirmPhone, setConfirmPhone] = useState("")
const [error, setError] = useState("")
    useEffect(() => {
       //clearAllSecureData();
setError("");
console.log("cam")
    }, [phone, confirmPhone]);
const handleNext = () => {
  if (!phone.startsWith("+")) {
    setError("Incluye el código de país (ej: +57)")
    return
  }

  if (phone.length < 8) {
    setError("Número inválido")
    return
  }

  setError("")
  setStep(2)
}
const cleanPhone = (num) => {
  return num.replace(/^\+/, "") // removes only leading +
}

const handleConfirm = async () => {
  if (phone !== confirmPhone) {
    setError("Los números no coinciden")
    return
  }

  setError("")
  const sanitizedPhone = cleanPhone(phone)

  console.log("Número enviado:", sanitizedPhone)
  await sendRequest(sanitizedPhone);
}
    const sendRequest = async (phoneReady) => {
        try {
            setLoading(true);

            const res = await fetch("https://aur-api-production.up.railway.app/request-verification", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contact: phoneReady,
                    type: "phone",
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                alert(data.error || "Error enviando solicitud");
                return;
            }
 console.log("data h", data)

                const dbUser = data.user || {};
                onNext(
                    { phone: phoneReady, verification: true },
                    dbUser
                );

        } catch (err) {
            console.log(err);
            alert("Error de conexión");
        } finally {
            setLoading(false);
        }
    };

   /* const checkStatus = async () => {
        try {
            setLoading(true);

            const res = await fetch("https://aur-api-production.up.railway.app/check-verification", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ contact: phone }),
            });

            const data = await res.json();
           

            

        } catch (err) {
            console.log(err);
            alert("Error verificando estado");
        } finally {
            setLoading(false);
        }
    };*/

    const changeNumber = () => {
        setSent(false);
    };

    return (

<View style={styles.container}>
  <Text style={styles.title}>Ingresa tu número</Text>

  {step === 1 && (
    <>
      <Text style={styles.paragraph}>
        Incluye el código de país (ej: +57)
      </Text>

      <TextInput
        placeholder="+57 300 123 4567"
        placeholderTextColor="#6B6B6B"
        value={phone}
        onChangeText={setPhone}
        style={styles.input}
        keyboardType="phone-pad"
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <TouchableOpacity style={styles.button} onPress={handleNext}>
        <Text style={styles.buttonText}>Continuar</Text>
      </TouchableOpacity>
    </>
  )}

  {step === 2 && (
    <>
      <Text style={styles.paragraph}>
        Confirma tu número ingresándolo nuevamente
      </Text>

      <Text style={styles.phone}>{phone}</Text>

      <TextInput
        placeholder="Repite tu número"
        placeholderTextColor="#6B6B6B"
        value={confirmPhone}
        onChangeText={setConfirmPhone}
        style={styles.input}
        keyboardType="phone-pad"
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <TouchableOpacity style={styles.button} onPress={handleConfirm}>
        <Text style={styles.buttonText}>
          {loading ? "Verificando..." : "Confirmar"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.secondaryButton}
        onPress={() => setStep(1)}
      >
        <Text style={styles.secondaryText}>Editar número</Text>
      </TouchableOpacity>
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
        textAlign: "center"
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
        error: {
            margin: 5,
            textAlign: "center",
        color: "#fd0707",
        fontSize: 14,
    },
});
