import PendingGuardians from "@/components/noactive";
import PinCodeInput from "@/components/steps/PinStep";
import { Horizon, Keypair } from "@stellar/stellar-sdk";
import { Tabs } from 'expo-router';
import * as SecureStore from "expo-secure-store";
import { useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { useApp } from '../contextUser';
const { decryptOnly } = require("../../self-wallet/wallet");
const TabsLayout = () => {
    const server = new Horizon.Server("https://horizon-testnet.stellar.org");

    const { keypair, setKeypair } = useApp();
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [isActive, setIsActive] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false); // after PIN entered
    const verifyAddresAsSigner = async (sourceAccountId, addr) => {
        try {
            const account = await server.loadAccount(sourceAccountId);
            const activeSigner = account.signers.filter(signer => signer.key == addr);
            const count = activeSigner.length;
            console.log(activeSigner)
            if (count == 0) {
                return false
            } else {
                if (activeSigner[0].weight >= 1) {
                    return true
                }
                return false
            }
        } catch (err) {
            console.error('Cannot load account:', err);
            throw err;
        }
    }

    const getPrivateKey = async () => {
        const key = String("wallet_keystore");

        return await SecureStore.getItemAsync(key);
    };
    const getPublicKey = async () => {
        const key = String("public_key");

        return await SecureStore.getItemAsync(key);
    };
    const handlePinComplete = async (pin) => {
        setIsProcessing(true);

        // Aquí podrías verificar el PIN ingresado con el almacenado
        // Por simplicidad, asumamos que el PIN correcto es "1234"
        if (keypair) {
            setIsLoading(false);
            return;
        }
        try {
            const keystore = await getPrivateKey();
            const dataKey = JSON.parse(keystore)
            const keyUser = await decryptOnly(dataKey.privateKey, pin);
            const ky = Keypair.fromRawEd25519Seed(keyUser.key);
            setKeypair(ky);
            /* const pubKey = await getPublicKey();
             const datapubKey = JSON.parse(pubKey)
             console.log(datapubKey.publicKey);
             if (datapubKey.publicKey != ky.publicKey()) {
                 const isSigner = await verifyAddresAsSigner(datapubKey.publicKey, ky.publicKey());
                 console.log(isSigner);
                 setIsActive(isSigner);
             } else {
                 setIsActive(true);
 
             }*/
            setIsActive(true);

            setIsLoading(false);
            console.log("✅ PIN correcto, acceso concedido");
        } catch (err) {

            console.log("❌ Error al obtener o desencriptar la clave:", err);
            setError("Ingresar el PIN correcto.");
            setIsLoading(true);
            return;
        } finally {
            setIsProcessing(false);
        }

    }

    return (<>
        {/* PIN SCREEN */}
        {isLoading && !isProcessing && (
            <View style={styles.screen}>
                <PinCodeInput
                    mode="verify"
                    title="Escribe tu PIN para acceder"
                    errorMessage={error}
                    clearExternalError={() => setError("")}
                    onComplete={handlePinComplete}
                />
            </View>
        )}

        {/* LOADING AFTER PIN */}
        {isProcessing && (
            <View style={styles.loadingScreen}>
                <ActivityIndicator size="large" color="#FF8A00" />
                <Text style={styles.loadingText}>Verificando cuenta...</Text>
            </View>
        )}

        {/* ACCOUNT NOT ACTIVE */}
        {!isLoading && !isProcessing && !isActive && (
            <PendingGuardians
                onResend={() => {
                    resendGuardianRequest();
                }}
            />
        )}

        {/* MAIN APP */}
        {!isLoading && !isProcessing && isActive && (
            <Tabs
                screenOptions={{
                    tabBarStyle: { display: "none" },
                    headerShown: false,
                }}
            >
                <Tabs.Screen name="index" />
            </Tabs>
        )}
    </>)

}
const styles = StyleSheet.create({
    loadingScreen: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#F8F9FB"
    },

    loadingText: {
        marginTop: 16,
        fontSize: 16,
        color: "#666"
    },
    screen: {
        flex: 1,
        backgroundColor: "#FF8A00",
        justifyContent: "center",
        alignItems: "center",
        padding: 24,
    },
});

export default TabsLayout