import Logo from '@/components/loadingLogoAnimation';
import PendingGuardians from "@/components/noactive";
import PinCodeInput from "@/components/steps/PinStep";
import { Horizon, Keypair } from "@stellar/stellar-sdk";
import { Tabs } from 'expo-router';
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useApp } from '../contextUser';

const { decryptOnly, ChangeSigner } = require("../../self-wallet/wallet");
const TabsLayout = () => {

    const server = new Horizon.Server("https://horizon.stellar.org");

    const { keypair, setKeypair, invitado, setinvitado, setOnboardingDone, pubkey, setpubkey } = useApp();
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [isActive, setIsActive] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false); // after PIN entered
    useEffect(() => {
        async function fetchData() {
            // You can await here
            const value2 = await SecureStore.getItemAsync("guess");
            // ...
            if (value2) {
                setinvitado(true);
                setIsLoading(false)
                setIsProcessing(false);
                setIsActive(true);
                setOnboardingDone(true)
            }

        }
        fetchData();
    }, [])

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
    const wait = (ms) => new Promise(res => setTimeout(res, ms));

    const getPrivateKey = async () => {
        const key = String("wallet_keystore");

        return await SecureStore.getItemAsync(key);
    };
    const getPublicKey = async () => {
        const key = String("public_key");

        return await SecureStore.getItemAsync(key);
    };
    const getDataRecover = async () => {
        const key = String("dataChangeSigner");

        return await SecureStore.getItemAsync(key);
    };
    const saveGuardianTransation = async (
        addresses,
        xdr,
        concepto
    ) => {
        try {
            if (!addresses || !xdr || !concepto) {
                console.log("phoneid and address required");
                return;
            }
            const response = await fetch("https://aur-api-production.up.railway.app/guardian", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    addresses,
                    xdr,
                    concepto
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Failed to create group transaction");
            }

            return data;

        } catch (error) {
            console.error("Create group error:", error);
            throw error;
        }
    }
    const reSendRecoveryToGuardians = async () => {
        try {
            let active = false;
            const pubKey = await getPublicKey();
            const datapubKey = JSON.parse(pubKey)
            if (datapubKey.publicKey != keypair.publicKey()) {
                const isSigner = await verifyAddresAsSigner(datapubKey.publicKey, keypair.publicKey());
                console.log(isSigner);
                setIsActive(isSigner);
                active = isSigner;
            } else {
                setIsActive(true);
                active = true;

            }
            setIsLoading(false);
            if (!active) {
                const recoverDataraw = await getDataRecover();
                const recoverData = JSON.parse(recoverDataraw)

                const { xdr, xdrRemove } = await ChangeSigner(datapubKey.publicKey, keypair, recoverData.guardianExists, recoverData.isMasterKey, recoverData.data?.secondary_address);
                if (!xdr || !xdrRemove) {
                    console.log("No guardian")
                } else {
                    await saveGuardianTransation(recoverData.addresses, xdr, "Recuperacion de cuenta añadiendo la nueva");
                    await saveGuardianTransation(recoverData.addresses, xdrRemove, "Recuperacion de cuenta eliminando la vieja")

                }
            }

        } catch (error) {

        }

    }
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
            const pubKey = await getPublicKey();
            const datapubKey = JSON.parse(pubKey)
            console.log(datapubKey.publicKey);
            setpubkey(datapubKey.publicKey);
            if (datapubKey.publicKey != ky.publicKey()) {
                const isSigner = await verifyAddresAsSigner(datapubKey.publicKey, ky.publicKey());
                console.log(isSigner);
                setIsActive(isSigner);
            } else {
                setIsActive(true);

            }
            await wait(550);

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
        {isLoading && !isProcessing && !invitado && (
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
            <View style={styles.screen}>

                <Logo />
            </View>

        )}

        {/* ACCOUNT NOT ACTIVE */}
        {!isLoading && !isProcessing && !isActive && (
            <PendingGuardians
                onResend={() => {
                    reSendRecoveryToGuardians();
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
        backgroundColor: "#0B0B0B"
    },

    loadingText: {
        fontSize: 16,
        color: "#666"
    },
    screen: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#0B0B0B",
        padding: 15,
    },
});

export default TabsLayout