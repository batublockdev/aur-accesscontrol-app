import { useApp } from '@/app/contextUser';
import { Feather, Ionicons } from "@expo/vector-icons";
import { Horizon } from "@stellar/stellar-sdk";
//import * as Clipboard from "expo-clipboard";
//import * as Sharing from "expo-sharing";
import Logo from '@/components/loadingLogoAnimation';
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";
import { ActivityIndicator, Modal, ScrollView, Share, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import SystemError from "./error404";

const { AddSigner } = require("../self-wallet/wallet");

const server = new Horizon.Server("https://horizon.stellar.org");
export default function AccountCard({ onBack }) {
    useEffect(() => {
        load();
    }, []);
    const { keypair, invitado, pubkey, setOnboardingDone } = useApp();
    const [error404, setError404] = useState(false);
    const [deleteModal, setDeleteModal] = useState(false);
    const [LogoutModal, setLogoutModall] = useState(false);


    const [loadingAccount, setLoadingAccount] = useState(true);
    const [Address, setAddress] = useState("GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN");
    const [maxWeight, setMaxWeight] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [phone, setPhone] = useState("");
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null); // { success: true/false, message: string }
    const [AccountNumber, setAccountNumber] = useState("313......");
    const [guardians, setGuardians] = useState([]);
    const [hasGuardians, setHasGuardians] = useState(false);
    const [privateKeyModal, setPrivateKeyModal] = useState(false);
    const [revealKey, setRevealKey] = useState(false);
    async function load() {
        try {
            setError404(false)
            setLoadingAccount(true);


            const url = `https://aur-api-production.up.railway.app/user?address=${encodeURIComponent(pubkey)}`;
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
                        const url = `https://aur-api-production.up.railway.app/user?address=${encodeURIComponent(s.key)}`;
                        const res = await fetch(url);
                        const rows = await res.json();
                        return rows?.data?.[0]?.name || rows?.data?.[0]?.phoneid || s.key;
                    } catch {
                        return s.key;
                    }
                })
            );

            setGuardians(guardiansPhoneInfo);

        } catch (err) {
            setError404(true)

            console.log("Error loading account:", err);
        } finally {
            setLoadingAccount(false);
        }
    }
    const shareOperationAddress = async () => {

        try {
            await Share.share({
                message: Address
            });
        } catch (error) {
            console.log(error);
        }
    };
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

            const url = `https://aur-api-production.up.railway.app/user?phoneid=${encodeURIComponent(normalizedPhone)}`;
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
            const addressNewGuardian = rows?.data[0]?.secondary_address || rows.data[0]?.address;

            const result = await AddSigner(Address, keypair, addressNewGuardian, maxWeight);
            if (!result) {
                setResult({
                    success: false,
                    message: "No se pudo agregar el guardián. Intenta nuevamente.",
                });
                return;
            }

            /*const response = await fetch(
                "https://aur-api-production.up.railway.app/add-guardian",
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
    const handleDeleteAccount = async () => {
        try {
            const keys = [
                "wallet_keystore",
                "public_key",
                "dataChangeSigner",
                "onboarding_complexxxx1",
            ];

            await Promise.all(
                keys.map((key) => SecureStore.deleteItemAsync(key))
            );

            console.log("✅ All secure data deleted");
            try {
                const response = await fetch("https://aur-api-production.up.railway.app/delete-user", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        // Add auth header if needed (token, etc.)
                    },
                    body: JSON.stringify({
                        phone: AccountNumber
                    }),
                });

                if (!response.ok) {
                    throw new Error("Backend confirmation failed");
                }
                setOnboardingDone(false);

                console.log("Backend notified successfully");
            } catch (notifyErr) {
                console.error("Failed to notify backend:", notifyErr);
                // Decide: show warning but still mark as success?
                // or setError(notifyErr.message);
            }
        } catch (error) {
            console.error("❌ Error clearing secure data:", error);
        }
    }

    const onLogout = async () => {
        try {
            const keys = [
                "wallet_keystore",
                "public_key",
                "dataChangeSigner",
                "onboarding_complexxxx1",
            ];

            await Promise.all(
                keys.map((key) => SecureStore.deleteItemAsync(key))
            );

            console.log("✅ All secure data deleted");
            setOnboardingDone(false)
        } catch (error) {
            console.error("❌ Error clearing secure data:", error);
        }
    }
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
                keypair?.publicKey(),
                "GAP6TOTEBNX6JDV7JUYNUD6J4QCYMNL7R6AHZU237UCCTN6WGEKLZCFG"           // current / logged-in user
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
    if (error404) {
        return <SystemError errorCode={404} onRetry={load} />
    }
    if (loadingAccount) {
        return (
            <View style={styles.loadingScreen}>
                <View style={styles.logoWrapper}>
                    <Logo />
                </View>
            </View>
        );
    }
    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={{ paddingBottom: 40 }} // optional, for spacing
            showsVerticalScrollIndicator={false}>
            {/* Header */}
            <View style={styles.accountHeader} accessible={true} accessibilityRole="header">
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={onBack}
                    accessibilityRole="button"
                    accessibilityLabel="Volver atrás"
                    accessibilityHint="Regresa a la pantalla anterior"
                >
                    <Ionicons name="arrow-back" size={22} color="#fff" />
                </TouchableOpacity>

                <Text style={styles.title}>
                    {invitado ? "Modo invitado" : "Mi Cuenta"}
                </Text>
            </View>

            {/* Account Card */}
            <View style={styles.accountCard} accessible={true} accessibilityRole="summary">
                <View style={styles.centerInfo}>
                    <Text style={styles.label} accessibilityRole="text">Número de cuenta</Text>
                    <Text style={styles.value} accessibilityRole="text">{AccountNumber}</Text>

                    <Text style={styles.label} accessibilityRole="text">Dirección Stellar</Text>
                    <Text style={styles.value} numberOfLines={1} accessibilityRole="text">
                        {Address}
                    </Text>
                </View>

                {/* QR Code - Important for blind users: announce the address instead */}
                <View
                    style={styles.qrContainer}
                    accessible={true}
                    accessibilityRole="image"
                    accessibilityLabel={`Código QR de la dirección: ${Address}`}
                    accessibilityHint="Este código QR contiene tu dirección para recibir fondos"
                >
                    <QRCode value={Address} size={120} />
                </View>

                {/* Action buttons */}
                <View style={styles.actionRow} accessible={true} accessibilityRole="toolbar">
                    <TouchableOpacity
                        style={styles.iconButton}
                        onPress={() => setPrivateKeyModal(true)}
                        accessibilityRole="button"
                        accessibilityLabel="Mostrar clave privada"
                        accessibilityHint="Advertencia: muestra la clave secreta de tu cuenta. Úsala con extrema precaución."
                    >
                        <Feather name="key" size={20} color="#fff" />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.iconButton}
                        onPress={shareOperationAddress}
                        accessibilityRole="button"
                        accessibilityLabel="Compartir dirección"
                        accessibilityHint="Comparte tu dirección Stellar con otros"
                    >
                        <Ionicons name="share-outline" size={20} color="#fff" />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Security Section */}
            <View style={styles.sectionHeader} accessible={true} accessibilityRole="header">
                <Text style={styles.sectionTitle}>Seguridad</Text>
                <TouchableOpacity
                    onPress={() => setModalVisible(true)}
                    disabled={invitado}
                    style={invitado && { opacity: 0.4 }}
                    accessibilityRole="button"
                    accessibilityLabel={invitado ? "Agregar guardián no disponible en modo invitado" : "Agregar nuevo guardián"}
                    accessibilityHint="Abre el formulario para agregar un guardián de recuperación"
                >
                    <Ionicons
                        name="add-circle"
                        size={26}
                        color={invitado ? "#6B6B6B" : "#00E705"}
                    />
                </TouchableOpacity>
            </View>

            {/* Guardians List or Empty State */}
            <View style={styles.card}>
                {hasGuardians ? (
                    guardians.map((g, i) => (
                        <View key={i} style={styles.guardianRow} accessible={true} accessibilityRole="text">
                            <Ionicons name="shield-checkmark" size={18} color="#00E705" />
                            <Text style={styles.guardianName}>{g}</Text>
                        </View>
                    ))
                ) : (
                    <View style={styles.emptyState} accessible={true} accessibilityRole="alert">
                        <Ionicons name="shield-outline" size={32} color="#6B6B6B" />
                        <Text style={styles.emptyTitle}>Sin protección</Text>
                        <Text style={styles.emptyText}>
                            Agrega guardianes para recuperar tu cuenta si pierdes acceso.
                        </Text>
                        <TouchableOpacity
                            style={[styles.primaryBtn, invitado && { opacity: 0.5 }]}
                            onPress={() => setModalVisible(true)}
                            disabled={invitado}
                            accessibilityRole="button"
                            accessibilityLabel={invitado ? "Solo disponible con cuenta registrada" : "Agregar guardián"}
                            accessibilityHint="Inicia el proceso para agregar un guardián"
                        >
                            <Text style={styles.primaryText}>
                                {invitado ? "Solo disponible con cuenta" : "Agregar guardián"}
                            </Text>
                        </TouchableOpacity>
                    </View>
                )}


            </View>
            {/* LOG OUT */}
            <TouchableOpacity
                style={styles.logoutBtn}
                onPress={() => setLogoutModall(true)}
            >
                <Ionicons name="log-out-outline" size={18} color="#fff" />
                <Text style={styles.logoutText}>Cerrar sesión</Text>
            </TouchableOpacity>

            {/* DELETE ACCOUNT */}
            <TouchableOpacity
                onPress={() => setDeleteModal(true)}
                disabled={invitado}
                style={[styles.deleteBtn, invitado && { opacity: 0.4 }]}
            >
                <Ionicons name="trash-outline" size={18} color="#FF4D4D" />
                <Text style={styles.deleteText}>Eliminar cuenta</Text>
            </TouchableOpacity>
            <Modal
                transparent
                animationType="fade"
                visible={LogoutModal}
                onRequestClose={() => setLogoutModall(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>

                        <Text style={styles.modalTitle}>
                            ⚠️ Cerrar sesiòn
                        </Text>

                        <Text style={styles.modalMessage}>
                            Esta acción eliminará tu cuenta de este equipo.
                            {"\n\n"}
                            Asegúrate de haber guardado tu clave privada.
                            {"\n\n"}
                            (Puedes perder tu cuenta si no lo haces)
                        </Text>

                        <View style={styles.modalButtons}>

                            <TouchableOpacity
                                style={[styles.modalBtn, styles.cancelBtn]}
                                onPress={() => setLogoutModall(false)}
                            >
                                <Text style={styles.modalBtnText}>Cancelar</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.modalBtn, styles.confirmDeleteBtn]}
                                onPress={onLogout}
                            >
                                <Text style={styles.modalBtnText}>
                                    Sí, cerrar
                                </Text>
                            </TouchableOpacity>

                        </View>

                    </View>
                </View>
            </Modal>
            <Modal
                transparent
                animationType="fade"
                visible={deleteModal}
                onRequestClose={() => setDeleteModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>

                        <Text style={styles.modalTitle}>
                            ⚠️ Eliminar cuenta
                        </Text>

                        <Text style={styles.modalMessage}>
                            Esta acción eliminará tu cuenta permanentemente.
                            {"\n\n"}
                            Asegúrate de haber guardado tu clave privada.
                        </Text>

                        <View style={styles.modalButtons}>

                            <TouchableOpacity
                                style={[styles.modalBtn, styles.cancelBtn]}
                                onPress={() => setDeleteModal(false)}
                            >
                                <Text style={styles.modalBtnText}>Cancelar</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.modalBtn, styles.confirmDeleteBtn]}
                                onPress={handleDeleteAccount}
                            >
                                <Text style={styles.modalBtnText}>
                                    Sí, eliminar
                                </Text>
                            </TouchableOpacity>

                        </View>

                    </View>
                </View>
            </Modal>
            {/* Private Key Modal */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={privateKeyModal}
                onRequestClose={() => setPrivateKeyModal(false)}
                accessibilityViewIsModal={true}   // Important for modals
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        {!revealKey ? (
                            <>
                                <Text style={styles.modalTitle} accessibilityRole="header">⚠️ Advertencia importante</Text>
                                <Text style={styles.warningMessage}>
                                    Tu clave privada controla completamente esta cuenta.
                                    Si alguien la obtiene, podrá robar todos tus fondos.{'\n\n'}
                                    Nunca compartas esta clave con nadie.
                                </Text>
                                <View style={styles.modalButtons}>
                                    <TouchableOpacity
                                        style={[styles.modalBtn, styles.cancelBtn]}
                                        onPress={() => setPrivateKeyModal(false)}
                                        accessibilityRole="button"
                                        accessibilityLabel="Cancelar"
                                    >
                                        <Text style={styles.modalBtnText}>Cancelar</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[styles.modalBtn, styles.confirmBtn]}
                                        onPress={() => setRevealKey(true)}
                                        accessibilityRole="button"
                                        accessibilityLabel="Entiendo el riesgo, continuar"
                                    >
                                        <Text style={styles.modalBtnText}>Entiendo</Text>
                                    </TouchableOpacity>
                                </View>
                            </>
                        ) : (
                            <>
                                <Text style={styles.modalTitle} accessibilityRole="header">Clave privada</Text>
                                <View style={styles.privateKeyBox} accessible={true}>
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
                                    accessibilityRole="button"
                                    accessibilityLabel="Cerrar y ocultar clave privada"
                                >
                                    <Text style={styles.closeResultText}>Cerrar</Text>
                                </TouchableOpacity>
                            </>
                        )}
                    </View>
                </View>
            </Modal>

            {/* Add Guardian Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={closeModal}
                accessibilityViewIsModal={true}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle} accessibilityRole="header">Agregar Guardián</Text>

                        {!result && !loading && (
                            <>
                                <Text style={styles.modalLabel}>Teléfono del guardián (ejemplo: 573001234567)</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="573xxxxxxxxx"
                                    value={phone}
                                    onChangeText={setPhone}
                                    keyboardType="phone-pad"
                                    autoFocus
                                    accessibilityRole="text"
                                    accessibilityLabel="Campo de teléfono del guardián"
                                    accessibilityHint="Ingresa el número de teléfono del guardián en formato internacional"
                                />

                                <View style={styles.modalButtons}>
                                    <TouchableOpacity
                                        style={[styles.modalBtn, styles.cancelBtn]}
                                        onPress={closeModal}
                                        accessibilityRole="button"
                                        accessibilityLabel="Cancelar"
                                    >
                                        <Text style={styles.modalBtnText}>Cancelar</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[styles.modalBtn, styles.confirmBtn]}
                                        onPress={handleAddGuardian}
                                        accessibilityRole="button"
                                        accessibilityLabel="Agregar guardián"
                                    >
                                        <Text style={styles.modalBtnText}>Agregar</Text>
                                    </TouchableOpacity>
                                </View>
                            </>
                        )}

                        {loading && (
                            <View style={styles.center}>
                                <ActivityIndicator size="large" color="#FF8A00" accessibilityLabel="Cargando" />
                                <Text style={styles.loadingText}>Procesando...</Text>
                            </View>
                        )}

                        {result && (
                            <View style={styles.center} accessible={true} accessibilityRole={result.success ? "alert" : "alert"} accessibilityLiveRegion="polite">
                                <Text style={[styles.resultTitle, { color: result.success ? "#4CAF50" : "#F44336" }]}>
                                    {result.success ? "¡Éxito!" : "Error"}
                                </Text>
                                <Text style={styles.resultMessage}>{result.message}</Text>
                                <TouchableOpacity
                                    style={styles.closeResultBtn}
                                    onPress={closeModal}
                                    accessibilityRole="button"
                                    accessibilityLabel="Cerrar"
                                >
                                    <Text style={styles.closeResultText}>Cerrar</Text>
                                </TouchableOpacity>
                            </View>
                        )}
                    </View>
                </View>
            </Modal>
        </ScrollView>);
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
        padding: 5
    },

    title: {
        fontSize: 20,
        fontWeight: "700",
        marginBottom: 16,
        marginLeft: 40,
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
        padding: 10,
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
    }, qrContainer: {
        marginTop: 20,
        alignItems: "center",
    },

    actionRow: {
        flexDirection: "row",
        justifyContent: "center",
        marginTop: 15,
        gap: 15,
    },

    iconButton: {
        backgroundColor: "#FF8A00",
        padding: 12,
        borderRadius: 50,
    },

    sectionHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: 20,
    },

    addIconBtn: {
        padding: 5,
    },

    guardianRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        paddingVertical: 8,
    },

    footer: {
        flexDirection: "row",
        justifyContent: "space-around",
        marginTop: 20,
    },

    footerIcon: {
        backgroundColor: "#333",
        padding: 14,
        borderRadius: 50,
    },
    emptyWrapper: {
        paddingVertical: 10,
    },

    emptyState: {
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 25,
        paddingHorizontal: 15,
        gap: 10,
    },



    emptyText: {
        fontSize: 13,
        color: "#aaa",
        textAlign: "center",
        lineHeight: 18,
        maxWidth: 260,
    },

    primaryAction: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        backgroundColor: "#FF8A00",
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 20,
        marginTop: 10,
    },

    primaryActionText: {
        color: "#fff",
        fontWeight: "600",
    },
    backButton: {
        position: "absolute",
        top: 2,
        left: 2,
        zIndex: 10,
        backgroundColor: "#1E1E1E",
        padding: 5,
        borderRadius: 50,
    },
    /*-----------*/
    container: {
        flex: 1,
        backgroundColor: "#0B0B0B",
        paddingHorizontal: 20,
    },

    loadingScreen: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#0B0B0B",
    },

    logoWrapper: {
        transform: [{ scale: 1.2 }],
    },

    accountHeader: {
        marginTop: 20,
        marginBottom: 20,
    },

    backButton: {
        marginBottom: 10,
    },

    title: {
        color: "#FFFFFF",
        fontSize: 22,
        fontWeight: "600",
    },

    accountCard: {
        backgroundColor: "#1A1A1A",
        borderRadius: 20,
        padding: 16,
        borderWidth: 1,
        borderColor: "#2A2A2A",
        marginBottom: 24,
    },

    centerInfo: {
        alignItems: "center",
        marginBottom: 14,
    },

    label: {
        color: "#6B6B6B",
        fontSize: 12,
        marginTop: 10,
    },

    value: {
        color: "#FFFFFF",
        fontSize: 14,
        fontWeight: "500",
    },

    qrContainer: {
        alignItems: "center",
        marginVertical: 14,
    },

    actionRow: {
        flexDirection: "row",
        justifyContent: "center",
        gap: 20,
        marginTop: 10,
    },

    iconButton: {
        backgroundColor: "#2A2A2A",
        padding: 12,
        borderRadius: 50,
    },

    sectionHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 10,
    },

    sectionTitle: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "600",
    },

    card: {
        backgroundColor: "#1A1A1A",
        borderRadius: 16,
        padding: 14,
        borderWidth: 1,
        borderColor: "#2A2A2A",
        marginBottom: 20,
    },

    guardianRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        paddingVertical: 8,
    },

    guardianName: {
        color: "#FFFFFF",
        flex: 1,
    },

    emptyState: {
        alignItems: "center",
        paddingVertical: 20,
    },

    emptyTitle: {
        color: "#FFFFFF",
        fontSize: 16,
        marginTop: 10,
    },

    emptyText: {
        color: "#6B6B6B",
        textAlign: "center",
        marginVertical: 10,
        fontSize: 13,
    },

    primaryBtn: {
        backgroundColor: "#00E705",
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 24,
    },

    primaryText: {
        color: "#0B0B0B",
        fontWeight: "600",
    },

    dangerBox: {
        backgroundColor: "rgba(255,77,77,0.1)",
        padding: 10,
        borderRadius: 10,
        marginBottom: 10,
    },

    privateKeyBox: {
        backgroundColor: "#000",
        padding: 12,
        borderRadius: 10,
    },

    privateKeyText: {
        color: "#00E705",
        fontSize: 12,
    },
    actionsContainer: {
        marginTop: 30,
        gap: 12,
    },

    logoutBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,

        backgroundColor: "#1A1A1A",
        borderRadius: 14,
        paddingVertical: 14,

        borderWidth: 1,
        borderColor: "#2A2A2A",
    },

    logoutText: {
        color: "#FFFFFF",
        fontWeight: "600",
    },

    deleteBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        margin: 5,

        backgroundColor: "rgba(255,77,77,0.08)",
        borderRadius: 14,
        paddingVertical: 14,

        borderWidth: 1,
        borderColor: "rgba(255,77,77,0.25)",
    },

    deleteText: {
        color: "#FF4D4D",
        fontWeight: "600",
    },

    /* MODAL */

    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.7)",
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },

    modalContent: {
        width: "100%",
        backgroundColor: "#1A1A1A",
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: "#2A2A2A",
    },

    modalTitle: {
        color: "#FFFFFF",
        fontSize: 18,
        fontWeight: "600",
        marginBottom: 10,
    },

    modalMessage: {
        color: "#A0A0A0",
        fontSize: 14,
        marginBottom: 20,
        lineHeight: 20,
    },

    modalButtons: {
        flexDirection: "row",
        justifyContent: "space-between",
        gap: 10,
    },

    modalBtn: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 12,
        alignItems: "center",
    },

    cancelBtn: {
        backgroundColor: "#2A2A2A",
    },

    confirmDeleteBtn: {
        backgroundColor: "#FF4D4D",
    },

    modalBtnText: {
        color: "#FFFFFF",
        fontWeight: "600",
    },
    actionsContainer: {
        marginTop: 30,
        gap: 12,
    },

    logoutBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        margin: 5,
        backgroundColor: "#1A1A1A",
        borderRadius: 14,
        paddingVertical: 14,

        borderWidth: 1,
        borderColor: "#2A2A2A",
    },

    logoutText: {
        color: "#FFFFFF",
        fontWeight: "600",
    },

    deleteBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,

        backgroundColor: "rgba(255,77,77,0.08)",
        borderRadius: 14,
        paddingVertical: 14,

        borderWidth: 1,
        borderColor: "rgba(255,77,77,0.25)",
    },

    deleteText: {
        color: "#FF4D4D",
        fontWeight: "600",
    },

    /* MODAL */

    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.7)",
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },

    modalContent: {
        width: "100%",
        backgroundColor: "#1A1A1A",
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: "#2A2A2A",
    },

    modalTitle: {
        color: "#FFFFFF",
        fontSize: 18,
        fontWeight: "600",
        marginBottom: 10,
    },

    modalMessage: {
        color: "#A0A0A0",
        fontSize: 14,
        marginBottom: 20,
        lineHeight: 20,
    },

    modalButtons: {
        flexDirection: "row",
        justifyContent: "space-between",
        gap: 10,
    },

    modalBtn: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 12,
        alignItems: "center",
    },

    cancelBtn: {
        backgroundColor: "#2A2A2A",
    },

    confirmDeleteBtn: {
        backgroundColor: "#FF4D4D",
    },

    modalBtnText: {
        color: "#FFFFFF",
        fontWeight: "600",
    },
});