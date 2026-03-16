import { useApp } from '@/app/contextUser';
import { registerForPushNotificationsAsync } from "@/utils/registerForPushNotificationsAsync";
import { Horizon } from "@stellar/stellar-sdk";
import { useEffect, useState } from "react";
import { ActivityIndicator, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
const { AddSigner } = require("../self-wallet/wallet");

const server = new Horizon.Server("https://horizon-testnet.stellar.org");
export default function AccountCard({ onBack }) {
    useEffect(() => {
        load();
    }, []);
    const { keypair } = useApp();
    const [loadingAccount, setLoadingAccount] = useState(true);
    const [Address, setAddress] = useState("");
    const [maxWeight, setMaxWeight] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [phone, setPhone] = useState("");
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null); // { success: true/false, message: string }
    const [AccountNumber, setAccountNumber] = useState("");
    const [guardians, setGuardians] = useState([]);
    const [hasGuardians, setHasGuardians] = useState(false);
    const [privateKeyModal, setPrivateKeyModal] = useState(false);
    const [revealKey, setRevealKey] = useState(false);
    async function load() {
        try {
            setLoadingAccount(true);

            const phone = await registerForPushNotificationsAsync();

            const url = `https://inez-appealable-lilly.ngrok-free.dev/user?tokennotification=${encodeURIComponent(phone)}`;
            const res = await fetch(url);
            const rows = await res.json();

            const user = rows?.data?.[0];
            if (!user) return;

            setAddress(user.address);
            setAccountNumber(user.phoneid);

            const info = await getRequiredSignaturesInfo(user.address);

            const hasSignerWithHighWeight = info.weightedSigners.some(s => s.weight > 1);
            setMaxWeight(hasSignerWithHighWeight);

            setHasGuardians(info.activeSignerCount > 0);

            // FIX: resolve async guardian fetch
            const guardiansPhoneInfo = await Promise.all(
                info.activeSigners.map(async (s) => {
                    try {
                        const url = `https://inez-appealable-lilly.ngrok-free.dev/user?address=${encodeURIComponent(s.key)}`;
                        const res = await fetch(url);
                        const rows = await res.json();

                        return rows?.data?.[0]?.phoneid || s.key;
                    } catch {
                        return s.key;
                    }
                })
            );

            setGuardians(guardiansPhoneInfo);

        } catch (err) {
            console.error("Error loading account:", err);
        } finally {
            setLoadingAccount(false);
        }
    }
    const handleAddGuardian = async () => {
        if (!phone.trim()) {
            Alert.alert("Error", "Por favor ingresa un número de teléfono");
            return;
        }

        setLoading(true);
        setResult(null);

        try {
            // Normalize phone (adjust according to your DB format)
            const normalizedPhone = phone.trim().replace(/[\s\-\+]/g, "");

            const url = `https://inez-appealable-lilly.ngrok-free.dev/user?phoneid=${encodeURIComponent(normalizedPhone)}`;
            const res = await fetch(url);
            const rows = await res.json();

            console.log("Loaded user data:", rows);
            if (!rows.data || rows.data.length === 0 || !rows.data[0].address || rows.data[0].found === 0) {
                setResult({
                    success: false,
                    message: "No se pudo encontrar el guardián con ese número. Asegúrate de que esté registrado en la aplicación.",
                });
                return;
            }
            const addressNewGuardian = rows.data[0]?.address;

            const result = await AddSigner(Address, keypair, addressNewGuardian, maxWeight);
            if (!result) {
                setResult({
                    success: false,
                    message: "No se pudo agregar el guardián. Intenta nuevamente.",
                });
                return;
            }

            /*const response = await fetch(
                "https://inez-appealable-lilly.ngrok-free.dev/add-guardian",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        guardianPhone: normalizedPhone,
                        // If needed: accountAddress: address, userPhone: currentUserPhone, ...
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Error del servidor");
            }*/

            setResult({
                success: true,
                message: "Guardián agregado correctamente",
            });
            load(); // Refresh account info to show new guardian
        } catch (err) {
            setResult({
                success: false,
                message: err.message || "No se pudo agregar el guardián",
            });
        } finally {
            setLoading(false);
        }
    };
    const closeModal = () => {
        setModalVisible(false);
        setPhone("");
        setResult(null);
        // Optional: refresh guardians list if success
        if (result?.success) {
            // You could call a refresh function here if you have one
        }
    };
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
            const excludedKeys = new Set([
                sourceAccountId,                // usually the master key
                keypair.publicKey(),
                "GCJWRFAW62LZB6LTSN57OMBYI6CATVFI3CKM63GSL7GNXIYDOL3J7FPY"           // current / logged-in user
                // "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF",  // ← add more if needed
            ]);
            // Current total weight possible = sum of all signer weights
            const totalPossibleWeight = signers.reduce((sum, s) => sum + s.weight, 0);

            console.log(`Total possible weight: ${totalPossibleWeight}`);

            // Filter signers where weight is greater than 0
            const activeSigners = account.signers.filter(signer => signer.weight > 0 &&
                !excludedKeys.has(signer.key)); // include account itself and master key even if weight=0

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
    if (loadingAccount) {
        return (
            <View style={styles.loadingScreen}>
                <ActivityIndicator size="large" color="#FF8A00" />
                <Text style={styles.loadingText}>Cargando cuenta...</Text>
            </View>
        );
    }
    return (
        <View style={styles.container}>

            <Text style={styles.title}>Mi Cuenta</Text>

            {/* Account Info */}
            <View style={styles.card}>

                <View style={styles.row}>
                    <Text style={styles.label}>Número</Text>
                    <Text style={styles.value}>{AccountNumber}</Text>
                </View>

                <View style={styles.row}>
                    <Text style={styles.label}>Dirección</Text>
                    <Text style={styles.value}>{Address}</Text>
                </View>

            </View>

            {/* Guardians Section */}
            <Text style={styles.sectionTitle}>Guardianes</Text>

            <View style={styles.card}>

                {hasGuardians ? (
                    guardians.map((g, i) => (
                        <View key={i} style={styles.guardianRow}>
                            <Text style={styles.guardianName}>{g}</Text>
                        </View>
                    ))
                ) : (
                    <View style={styles.warningBox}>
                        <Text style={styles.warningText}>
                            ⚠️ Esta cuenta necesita al menos un guardián para que tengas
                            control completo y mayor seguridad.
                        </Text>
                    </View>
                )}

                <TouchableOpacity
                    style={styles.addButton}
                    onPress={() => setModalVisible(true)}
                    activeOpacity={0.8}
                >
                    <Text style={styles.addButtonText}>Agregar Guardián</Text>
                </TouchableOpacity>

            </View>
            <View style={styles.footer}>
                <TouchableOpacity
                    style={styles.returnButton}
                    onPress={onBack}
                >
                    <Text style={styles.returnButtonText}>Volver al inicio</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.privateKeyButton}
                    onPress={() => setPrivateKeyModal(true)}
                >
                    <Text style={styles.privateKeyButtonText}>
                        Mostrar clave privada
                    </Text>
                </TouchableOpacity>
            </View>
            {/* ──────────────────────────────────────────────── */}
            {/*                   MODAL                          */}
            {/* ──────────────────────────────────────────────── */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={privateKeyModal}
                onRequestClose={() => setPrivateKeyModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>

                        {!revealKey ? (
                            <>
                                <Text style={styles.modalTitle}>⚠️ Advertencia</Text>

                                <Text style={styles.warningMessage}>
                                    Tu clave privada controla completamente esta cuenta.
                                    Si alguien la obtiene, podrá robar todos tus fondos.
                                    {"\n\n"}
                                    Nunca compartas esta clave con nadie.
                                </Text>

                                <View style={styles.modalButtons}>
                                    <TouchableOpacity
                                        style={[styles.modalBtn, styles.cancelBtn]}
                                        onPress={() => setPrivateKeyModal(false)}
                                    >
                                        <Text style={styles.modalBtnText}>Cancelar</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={[styles.modalBtn, styles.confirmBtn]}
                                        onPress={() => setRevealKey(true)}
                                    >
                                        <Text style={styles.modalBtnText}>Entiendo</Text>
                                    </TouchableOpacity>
                                </View>
                            </>
                        ) : (
                            <>
                                <Text style={styles.modalTitle}>Clave privada</Text>

                                <View style={styles.privateKeyBox}>
                                    <Text selectable style={styles.privateKeyText}>
                                        {keypair?.secret()}
                                    </Text>
                                </View>

                                <TouchableOpacity
                                    style={styles.closeResultBtn}
                                    onPress={() => {
                                        setRevealKey(false);
                                        setPrivateKeyModal(false);
                                    }}
                                >
                                    <Text style={styles.closeResultText}>Cerrar</Text>
                                </TouchableOpacity>
                            </>
                        )}

                    </View>
                </View>
            </Modal>
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={closeModal}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Agregar Guardián</Text>

                        {!result && !loading && (
                            <>
                                <Text style={styles.modalLabel}>
                                    Teléfono del guardián (ej: 573001234567)
                                </Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="573xxxxxxxxx"
                                    value={phone}
                                    onChangeText={setPhone}
                                    keyboardType="phone-pad"
                                    autoFocus
                                />

                                <View style={styles.modalButtons}>
                                    <TouchableOpacity
                                        style={[styles.modalBtn, styles.cancelBtn]}
                                        onPress={closeModal}
                                    >
                                        <Text style={styles.modalBtnText}>Cancelar</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={[styles.modalBtn, styles.confirmBtn]}
                                        onPress={handleAddGuardian}
                                    >
                                        <Text style={styles.modalBtnText}>Agregar</Text>
                                    </TouchableOpacity>
                                </View>
                            </>
                        )}

                        {loading && (
                            <View style={styles.center}>
                                <ActivityIndicator size="large" color="#FF8A00" />
                                <Text style={styles.loadingText}>Procesando...</Text>
                            </View>
                        )}

                        {result && (
                            <View style={styles.center}>
                                <Text
                                    style={[
                                        styles.resultTitle,
                                        { color: result.success ? "#4CAF50" : "#F44336" },
                                    ]}
                                >
                                    {result.success ? "¡Éxito!" : "Error"}
                                </Text>
                                <Text style={styles.resultMessage}>{result.message}</Text>

                                <TouchableOpacity
                                    style={styles.closeResultBtn}
                                    onPress={closeModal}
                                >
                                    <Text style={styles.closeResultText}>Cerrar</Text>
                                </TouchableOpacity>
                            </View>
                        )}
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const ORANGE = "#FF8A00";

const styles = StyleSheet.create({
    privateKeyButton: {
        marginTop: 14,
        borderWidth: 1,
        borderColor: "#FF8A00",
        paddingVertical: 12,
        borderRadius: 10,
        alignItems: "center",
    },

    privateKeyButtonText: {
        color: "#FF8A00",
        fontWeight: "600",
    },

    warningMessage: {
        fontSize: 15,
        color: "#555",
        textAlign: "center",
        marginBottom: 24,
        lineHeight: 22,
    },

    privateKeyBox: {
        backgroundColor: "#F4F4F4",
        padding: 14,
        borderRadius: 10,
        marginBottom: 20,
    },

    privateKeyText: {
        fontSize: 13,
        fontFamily: "monospace",
        textAlign: "center",
    },
    loadingScreen: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#F8F9FB"
    },
    footer: {
        marginTop: 32,
    },
    returnButton: {
        backgroundColor: "#6B7280", // gray
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: "center",
    },
    returnButtonText: {
        color: "white",
        fontSize: 16,
        fontWeight: "600",
    },
    container: {
        flex: 1,
        backgroundColor: "#F8F9FB",
        padding: 20
    },

    title: {
        fontSize: 20,
        fontWeight: "700",
        marginBottom: 16
    },

    sectionTitle: {
        fontSize: 14,
        fontWeight: "600",
        color: "#666",
        marginTop: 20,
        marginBottom: 8
    },

    card: {
        backgroundColor: "#FFF",
        borderRadius: 14,
        padding: 16,
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 6,
        elevation: 2
    },

    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 12
    },

    label: {
        color: "#777",
        fontSize: 14
    },

    value: {
        fontWeight: "600",
        maxWidth: "65%"
    },

    guardianName: {
        fontSize: 15,
        fontWeight: "500",
        marginBottom: 8
    },

    warningBox: {
        backgroundColor: "#FFF3E6",
        padding: 14,
        borderRadius: 10,
        marginBottom: 14
    },

    warningText: {
        color: "#A85A00",
        fontSize: 14,
        lineHeight: 20
    },
    guardianRow: {
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: "#EEE"
    },
    addButton: {
        marginTop: 10,
        backgroundColor: ORANGE,
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: "center"
    },

    addButtonText: {
        color: "#FFF",
        fontWeight: "600",
        fontSize: 16
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },
    modalContent: {
        backgroundColor: "white",
        borderRadius: 16,
        padding: 24,
        width: "100%",
        maxWidth: 380,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: "700",
        marginBottom: 20,
        textAlign: "center",
    },
    modalLabel: {
        fontSize: 15,
        color: "#555",
        marginBottom: 8,
    },
    input: {
        borderWidth: 1,
        borderColor: "#DDD",
        borderRadius: 10,
        padding: 14,
        fontSize: 16,
        marginBottom: 20,
        backgroundColor: "#FAFAFA",
    },
    modalButtons: {
        flexDirection: "row",
        justifyContent: "space-between",
    },
    modalBtn: {
        flex: 1,
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: "center",
        marginHorizontal: 6,
    },
    cancelBtn: {
        backgroundColor: "#E0E0E0",
    },
    confirmBtn: {
        backgroundColor: "#FF8A00",
    },
    modalBtnText: {
        color: "white",
        fontWeight: "600",
        fontSize: 16,
    },
    center: {
        alignItems: "center",
        paddingVertical: 30,
    },
    loadingText: {
        marginTop: 16,
        fontSize: 16,
        color: "#666",
    },
    resultTitle: {
        fontSize: 22,
        fontWeight: "bold",
        marginBottom: 12,
    },
    resultMessage: {
        fontSize: 16,
        textAlign: "center",
        marginBottom: 24,
        lineHeight: 22,
        color: "#444",
    },
    closeResultBtn: {
        backgroundColor: "#333",
        paddingVertical: 14,
        paddingHorizontal: 40,
        borderRadius: 12,
    },
    closeResultText: {
        color: "white",
        fontWeight: "600",
        fontSize: 16,
    },

});