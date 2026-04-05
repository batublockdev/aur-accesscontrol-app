import { registerForPushNotificationsAsync } from "@/utils/registerForPushNotificationsAsync";
import { Horizon, Keypair } from "@stellar/stellar-sdk";
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import 'react-native-get-random-values';
import { useApp } from '../../app/contextUser';
const { execution, createAccountTobeSigner, removeAccountSponsorship, executionImport, ChangeSigner, Add_AdmSign_Trustline, decryptOnly } = require("../../self-wallet/wallet");

const server = new Horizon.Server(
    "https://horizon.stellar.org"
);

export default function SuccessStep({ onFinished, data, error, setdata }) {
    const [errorMessage, setErrorMessage] = useState("");
    const [isError, setIsError] = useState(false);
    const { setKeypair, setpubkey } = useApp();

    const savePrivateKey = async (privateKey,) => {
        try {
            if (!privateKey) {
                console.error("❌ Missing push token or private key");
                return;
            }

            const key = String("wallet_keystore");

            await SecureStore.setItemAsync(
                key,
                JSON.stringify({ privateKey }),
                { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY }
            );

            console.log("✅ Private key saved securely");
        } catch (error) {
            console.error("❌ SecureStore error:", error);
        }
    };
    const savePublicKey = async (publicKey) => {
        try {
            if (!publicKey) {
                console.error("❌ Missing push token or private key");
                return;
            }

            const key = String("public_key");

            await SecureStore.setItemAsync(
                key,
                JSON.stringify({ publicKey }),
                { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY }
            );

            console.log("✅ Private key saved securely");
        } catch (error) {
            console.error("❌ SecureStore error:", error);
        }
    };
    const savedataChangeSigner = async (data) => {
        try {
            if (!data) {
                console.error("❌ Missing push token or private key");
                return;
            }

            const key = String("dataChangeSigner");

            await SecureStore.setItemAsync(
                key,
                JSON.stringify(data),
                { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY }
            );

            console.log("✅ Private key saved securely");
        } catch (error) {
            console.error("❌ SecureStore error:", error);
        }
    };
    const saveUser_Secudary = async (phone, addr) => {
        try {
            if (!phone || !addr) {
                console.log("phone and address required");
                return;
            }

            const res = await fetch("https://aur-api-production.up.railway.app/secondary-account", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    phone: phone,
                    public_addr: addr,
                }),
            });

            const data = await res.json();

            if (res.ok) console.log("✅ Secondary User registered successfully");
            else console.log(data.error);

        } catch (error) {
            console.error(error);
        }
    };
    const saveUser = async (phone, addr, token, name) => {
        try {
            if (!phone || !addr || !token) {
                console.log("phoneid and address required");
                return;
            }

            const res = await fetch("https://aur-api-production.up.railway.app/usuarios", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    phoneid: phone,
                    address: addr,
                    tokennotification: token,
                    name: name
                }),
            });

            const data = await res.json();

            if (res.ok) console.log("✅ User registered successfully");
            else console.log(data.error);

        } catch (error) {
            console.error(error);
        }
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
    const getRequiredSignaturesInfo = async (sourceAccountId) => {
        try {
            const account = await server.loadAccount(sourceAccountId);

            // These are the three thresholds (numbers 0–255)
            const thresholds = account.thresholds; // { low_threshold, med_threshold, high_threshold }

            // Signers = array of { key: 'G...', weight: number, type: 'ed25519_public_key' | 'sha256_hash' | ... }
            const signers = account.signers;

            // Most payments / common ops use **medium** threshold
            const relevantThreshold = thresholds.med_threshold; // ← change to low/high if needed

            console.log(`Medium threshold: ${relevantThreshold}`);

            // Current total weight possible = sum of all signer weights
            const excludedKeys = new Set([
                sourceAccountId,                // usually the master key
                "GAP6TOTEBNX6JDV7JUYNUD6J4QCYMNL7R6AHZU237UCCTN6WGEKLZCFG"           // current / logged-in user
                // "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF",  // ← add more if needed
            ]);
            // Current total weight possible = sum of all signer weights
            const totalPossibleWeight = signers.reduce((sum, s) => sum + s.weight, 0);

            console.log(`Total possible weight: ${totalPossibleWeight}`);

            // Filter signers where weight is greater than 0
            const activeSigners = account.signers.filter(signer => signer.weight > 0 &&
                !excludedKeys.has(signer.key));

            const count = activeSigners.length;

            // Optional: also show some details
            console.log(`Account: ${sourceAccountId}`);
            console.log(`Active signers (weight > 0): ${count}`);
            console.log("Details:", activeSigners.map(s => ({
                key: s.key,
                weight: s.weight,
                type: s.type
            })));

            // You can return more info if needed


            // If totalPossibleWeight < relevantThreshold → impossible to sign this tx at all

            return {
                activeSignerCount: count,
                totalSignersIncludingZero: account.signers.length,
                thresholds: account.thresholds,
                activeSigners: activeSigners,
                threshold: relevantThreshold,
                signersCount: signers.length,
                weightedSigners: signers,
                totalPossible: totalPossibleWeight,
                needsAtLeastWeight: relevantThreshold
            };
        } catch (err) {
            console.error('Cannot load account:', err);
            throw err;
        }
    }
    const [stage, setStage] = useState(0);
    const [token, setToken] = useState(null);
    const [addr, setAddr] = useState(null);
    const [phone, setPhone] = useState(null);

    const wait = (ms) => new Promise(res => setTimeout(res, ms));


    useEffect(() => {
        const run = async () => {
            try {
                await wait(150);

                console.log("Datos recibidos:", {
                    name: data?.name,
                    address: data?.address,
                    secondary_address: data?.secondary_address,
                    phone: data?.phone,
                    pin: data?.pin ? "•••" : undefined,
                    recoveryMethod: data?.recoveryMethod,
                    secret: data?.secret ? "•••" : undefined,
                });


                const phoneValue = data.phone;
                if (!phoneValue) throw new Error("No se encontró número de teléfono");
                setPhone(phoneValue);

                const pin = data.pin;
                if (!pin) throw new Error("No se encontró pin");

                let key;
                let keyStore;
                let accountInfo;
                let PublicKey;
                let isMasterKey = !data.secondary_address ? true : false;
                let guardianExists = false;

                console.log("Is master key change:", isMasterKey);



                // ────────────────────────────────────────────────
                // 1. Generar o importar clave según el caso
                // ────────────────────────────────────────────────
                const { mnemonic, publicKey, keystore, kp } = await execution(data.pin);

                if (!data.recoveryMethod || data.recoveryMethod === "guardian") {
                    console.log("Mnemonic:", mnemonic);
                    console.log("Public Key:", publicKey);
                    console.log("Keystore:", keystore);

                    keyStore = keystore;
                    PublicKey = publicKey
                    const ky = Keypair.fromSecret(kp.secret());
                    setKeypair(ky);
                    console.log("k:", kp.secret());
                    await createAccountTobeSigner(ky);
                }

                //Check if the account already exists (if address provided) to decide if we need to create it or just add signer
                if (!data.address) {
                    console.log("No address provided, creating account...");
                    await Add_AdmSign_Trustline(kp);

                } else {
                    const mainAddress = !data.secondary_address ? data.address : data.secondary_address;
                    if (data.recoveryMethod === "guardian") {
                        console.log("Recovery method: Guardian - adding guardian signer...");
                        accountInfo = await getRequiredSignaturesInfo(data.address);
                        //ojo aqui
                        guardianExists = accountInfo.activeSigners.length > 0; // ojo  si hay más de 3 signers activos, asumimos que hay un guardian 
                        console.log("Account info:", accountInfo.activeSigners);

                        // look for the guardian signer and send the change signer tx with guardian signature required
                        console.log("Guardian signer detected, sending ChangeSigner with guardian signature required...");
                        //const xdr = await ChangeSigner(data.address, ky, guardianExists, isMasterKey, data?.secondary_address, accountInfo.activeSigners);
                        // find the guardian signer
                        // != data.address
                        // != admin signer
                        //const guardianSigner = accountInfo.activeSigners.find(s => s.key !== data.address && s.key !== "GDUKMGUGDZQK6YHYA5Z6AY2G4XDSZPSZ3SW5UN3ARVMO6QSRDWP5YLEX" && s.type === "ed25519_public_key");

                        console.log("Guardian exists:", guardianExists);



                        const { xdr, xdrRemove } = await ChangeSigner(data.address, kp, guardianExists, isMasterKey, data?.secondary_address);
                        const addresses = accountInfo.activeSigners.map(s => s.key);
                        const dataChangeSigner = {
                            address: data.address,
                            guardianExists,
                            isMasterKey,
                            data,
                            addresses
                        }
                        if (!xdr || !xdrRemove) {
                            console.log("No guardian")
                        } else {
                            await savedataChangeSigner(dataChangeSigner);

                            await saveGuardianTransation(addresses, xdr, "Recuperacion de cuenta añadiendo la nueva");
                            await saveGuardianTransation(addresses, xdrRemove, "Recuperacion de cuenta eliminando la vieja")

                        }


                        if (!data.secondary_address) {
                            console.log("No secondary address provided, saving it with primary address...");
                        } else {
                            await removeAccountSponsorship(data.secondary_address);
                            console.log("Secondary address provided, removing sponsorship...");
                        }
                    } else {
                        console.log("Recovery method: Secret - adding new signer with secret key...");
                        console.log("Guardian recovery selected", data.secret);
                        if (!data.secret) throw new Error("No se proporcionó clave secreta");


                        let keypairUser;
                        try {
                            keypairUser = Keypair.fromSecret(data.secret);
                            setKeypair(keypairUser);

                        } catch (e) {
                            throw new Error("Clave secreta inválida");
                        }

                        const mainAddress = data.secondary_address || data.address;
                        if (mainAddress !== keypairUser.publicKey()) {
                            throw new Error("La clave secreta no corresponde a la dirección de la cuenta");
                        }
                        const { publicKey, keystore, secrect } = await executionImport(data.secret, data.pin)
                        keyStore = keystore;
                        PublicKey = publicKey

                        console.log("Public Key:", publicKey);
                    }
                }


                // crear cuenta
                console.log("Creating account...");
                //const { mnemonic, publicKey, keystore } = await execution(data.pin);
                console.log("Creando cuenta con publicKey:", PublicKey);
                console.log("Cuenta creada con publicKey:", PublicKey);
                setAddr(PublicKey);

                // obtener push token
                let pushToken;
                try {

                    pushToken = await registerForPushNotificationsAsync();
                } catch {
                    pushToken = "x";
                } console.log("📲 Push token:", pushToken);

                setToken(pushToken); // solo para UI
                setStage(1);

                await wait(150);
                if (!PublicKey) throw new Error("No se generó clave pública");
                // usar el token REAL (no el state)
                if (!data.address) {
                    await savePublicKey(PublicKey)
                    setpubkey(PublicKey)
                    await saveUser(phoneValue, PublicKey, pushToken, data.name);
                } else {
                    await savePublicKey(data.address)
                    setpubkey(data.address)

                    await saveUser(phoneValue, data.address, pushToken, data.name);
                    if (data.recoveryMethod === "guardian") {
                        await saveUser_Secudary(phoneValue, PublicKey);
                    }
                }

                await savePrivateKey(keyStore);


                setStage(2);

                await wait(1000);
                onFinished?.();
            } catch (err) {
                console.log("Error crítico en la creación/recuperación de cuenta:", err);

                let message = "Ocurrió un error inesperado";

                if (err.message?.includes("Clave secreta inválida")) {
                    message = "La clave secreta no es válida";
                } else if (err.message?.includes("no corresponde a la dirección")) {
                    message = "La clave secreta no pertenece a esta cuenta";
                } else if (err.message?.includes("No se encontró número de teléfono")) {
                    message = "Falta información del teléfono";
                } else if (err.message?.includes("timeout") || err.message?.includes("network")) {
                    message = "Problema de conexión. Verifica tu internet";
                } else if (err.message) {
                    message = err.message;
                }

                setErrorMessage(message);
                setIsError(true);
                setdata({});
            }

        };

        run();
    }, []);

    return (
        <View style={styles.container}>
            {isError ? (
                <>
                    <Text style={[styles.title, styles.error]}>Algo salió mal</Text>

                    <Text style={styles.sub}>{errorMessage}</Text>

                    <TouchableOpacity style={styles.button} onPress={error}>
                        <Text style={styles.buttonText}>Volver</Text>
                    </TouchableOpacity>
                </>
            ) : stage < 2 ? (
                <>
                    <ActivityIndicator size="large" color="#00E705" />

                    <Text style={styles.title}>
                        {stage === 0 && "Creando tu cuenta..."}
                        {stage === 1 && "Guardando tu información..."}
                    </Text>

                    <Text style={styles.sub}>
                        Esto solo tomará unos segundos
                    </Text>
                </>
            ) : (
                <>
                    <Text style={[styles.title, styles.success]}>
                        Todo listo
                    </Text>

                    <Text style={styles.sub}>
                        Tu cuenta está preparada para usar
                    </Text>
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
        alignItems: "center",
    },

    title: {
        color: "#FFFFFF",
        fontSize: 22,
        fontWeight: "600",
        marginTop: 20,
        textAlign: "center",
    },

    sub: {
        color: "#A0A0A0",
        fontSize: 14,
        marginTop: 10,
        textAlign: "center",
    },

    button: {
        marginTop: 30,
        backgroundColor: "#00E705",
        height: 52,
        borderRadius: 26,
        paddingHorizontal: 32,
        justifyContent: "center",
        alignItems: "center",
    },

    buttonText: {
        color: "#0B0B0B",
        fontSize: 15,
        fontWeight: "600",
    },

    success: {
        color: "#00E705",
    },

    error: {
        color: "#FF4D4D",
    },
});