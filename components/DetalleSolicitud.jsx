import { useApp } from '@/app/contextUser';
import { registerForPushNotificationsAsync } from "@/utils/registerForPushNotificationsAsync";
import * as StellarSdk from "@stellar/stellar-sdk";
import { StrKey } from "@stellar/stellar-sdk";

import { useState } from "react";
import {
    ActivityIndicator,
    ScrollView,
    Share,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import { parseXdrToSolicitudes } from "../utils/decoder";

/* ───────── Descripción simple ───────── */

const serverhorizon = new StellarSdk.Horizon.Server(
    "https://horizon-testnet.stellar.org",
);
function short(address) {
    if (!address) return "";
    return address.slice(0, 4) + "..." + address.slice(-4);
}
function DescripcionSimple({ solicitud }) {

    switch (solicitud.type) {
        case "CHANGE_TRUST": {
            const spokenText = `
Esta aplicación quiere agregar un nuevo activo a tu cuenta.
El activo se llama ${solicitud.assetCode}.
Al aprobar, tu cuenta podrá recibir y guardar este activo hasta un límite de ${solicitud.limit} ${solicitud.assetCode}.
Este activo no es XLM y su emisor puede tener control sobre él.
            `;

            return (
                <Text
                    style={styles.paragraph}
                    accessible
                    accessibilityRole="text"
                    accessibilityLabel={spokenText}
                >
                    Esta aplicación quiere{" "}
                    <Text style={styles.bold}>agregar un nuevo activo</Text> a tu
                    cuenta. El activo se llama{" "}
                    <Text style={styles.bold}>{solicitud.assetCode}</Text> y es
                    emitido por{" "}
                    <Text style={styles.bold}>otra organización</Text>.
                    {"\n\n"}
                    Al aprobar, tu cuenta podrá{" "}
                    <Text style={styles.bold}>recibir y mantener</Text> este
                    activo hasta un máximo de{" "}
                    <Text style={styles.bold}>
                        {solicitud.limit} {solicitud.assetCode}
                    </Text>.
                    {"\n\n"}
                    <Text style={styles.warning}>Importante:</Text> este activo{" "}
                    <Text style={styles.bold}>no es XLM</Text> y su emisor puede
                    tener <Text style={styles.bold}>control sobre él</Text>.
                </Text>
            );
        }
        case "SET_OPTIONS": {
            const spokenText = `
Esta solicitud quiere cambiar los permisos de una cuenta.
Se agregará un nuevo firmante que podrá aprobar transacciones.
El nuevo firmante es ${short(solicitud.signer)}.
Esto significa que esta cuenta tendrá  control compartido.
`;

            return (
                <Text
                    style={styles.paragraph}
                    accessible
                    accessibilityRole="text"
                    accessibilityLabel={spokenText}
                >
                    Cuenta afectada:
                    {"\n"}
                    <Text style={styles.bold}>
                        {short(solicitud.sourceAccount)}
                    </Text>
                    {"\n"}
                    {"\n"}

                    Se agregará un nuevo{" "}
                    <Text style={styles.bold}>firmante autorizado</Text> que podrá
                    aprobar transacciones desde esta cuenta.
                    {"\n\n"}
                    El nuevo firmante será:
                    {"\n"}
                    <Text style={styles.bold}>
                        {short(solicitud.signer)}
                    </Text>

                </Text>
            );
        }
        case "SET_OPTIONS": {
            return (
                <Text style={styles.paragraph}>
                    Esta solicitud quiere{" "}
                    <Text style={styles.bold}>recuperar el acceso a una cuenta</Text>.
                    {"\n\n"}

                    Cuenta:
                    {"\n"}
                    <Text style={styles.bold}>
                        {short(solicitud.sourceAccount)}
                    </Text>

                    {"\n\n"}

                    Si apruebas, esta cuenta tendrá{" "}
                    <Text style={styles.bold}>un nuevo permiso para firmar</Text>.
                </Text>
            );
        }

        case "PAYMENT": {

            const spokenText = `
La aplicación ${solicitud.dapp} solicita tu firma para autorizar un pago.
Si apruebas, se enviarán ${solicitud.amount} ${solicitud.assetCode} desde tu cuenta a otra cuenta en la red Stellar.
Esta herramienta solo firma la operación.
Después de firmar, la transacción será enviada a la red y no se puede deshacer.
            `;

            return (
                <View
                    accessible
                    accessibilityRole="text"
                    accessibilityLabel={spokenText}
                >
                    <Text style={styles.paragraph}>
                        La aplicación{" "}
                        <Text style={styles.bold}>{solicitud.dapp}</Text>{" "}
                        solicita tu{" "}
                        <Text style={styles.bold}>firma</Text> para autorizar
                        una transacción en la red Stellar.
                    </Text>

                    <Text style={styles.paragraph}>
                        Si apruebas, se enviarán{" "}
                        <Text style={styles.bold}>
                            {solicitud.amount} {solicitud.assetCode}
                        </Text>{" "}
                        desde tu cuenta a otra cuenta.
                    </Text>

                    <Text style={styles.paragraph}>
                        Esta herramienta{" "}
                        <Text style={styles.bold}>
                            solo firma la operación
                        </Text>{" "}
                        y no controla tus fondos.
                    </Text>

                    <Text style={styles.warning}>
                        Importante: después de firmar, la transacción{" "}
                        <Text style={styles.bold}>no se puede deshacer</Text>.
                    </Text>
                </View>
            );
        }

        case "INVOKE_CONTRACT": {
            const spokenText = `
Esta aplicación quiere ejecutar una acción automática en tu nombre.
Esta acción puede mover dinero o cambiar el estado de tu cuenta.
Aprueba solo si confías en esta aplicación.
            `;

            return (
                <Text
                    style={styles.paragraph}
                    accessible
                    accessibilityRole="text"
                    accessibilityLabel={spokenText}
                >
                    Esta aplicación quiere{" "}
                    <Text style={styles.bold}>
                        ejecutar una acción automática
                    </Text>{" "}
                    en tu nombre.
                    {"\n\n"}
                    Esta acción puede{" "}
                    <Text style={styles.bold}>
                        mover fondos o cambiar el estado
                    </Text>{" "}
                    de tu cuenta, incluso si no ves un pago directo.
                    {"\n\n"}
                    Aprueba solo si{" "}
                    <Text style={styles.bold}>
                        confías en esta aplicación
                    </Text>.
                </Text>
            );
        }

        default:
            return null;
    }
}

/* ───────── Main component ───────── */

export default function DetalleSolicitud({ data, onBack }) {
    const getRequiredSignaturesInfo = async () => {
        try {
            const sourceAccountId = solicitud.sourceAccount;
            const account = await serverhorizon.loadAccount(sourceAccountId);

            // These are the three thresholds (numbers 0–255)
            const thresholds = account.thresholds; // { low_threshold, med_threshold, high_threshold }

            // Signers = array of { key: 'G...', weight: number, type: 'ed25519_public_key' | 'sha256_hash' | ... }
            const signers = account.signers;

            // Most payments / common ops use **medium** threshold
            const relevantThreshold = thresholds.med_threshold; // ← change to low/high if needed

            console.log(`Medium threshold: ${relevantThreshold}`);

            // Current total weight possible = sum of all signer weights
            const totalPossibleWeight = signers.reduce((sum, s) => sum + s.weight, 0);

            console.log(`Total possible weight: ${totalPossibleWeight}`);

            // Filter signers where weight is greater than 0
            const activeSigners = account.signers.filter(signer => signer.weight > 0);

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
    console.log("DetalleSolicitud received data:", data);
    const reject = () => {
        setStatus("rejected");
        onBack();
    };
    const realData = data?.data ?? data;

    console.log("DetalleSolicitud received data:", realData);

    const solicitud = parseXdrToSolicitudes(
        realData.xdr,
        StellarSdk.Networks.TESTNET,
        realData.id,
        realData.status,
        realData.date_created
    )[0];

    const [status, setStatus] = useState("idle");
    // idle | loading | success | error
    const [txHashX, setTxHash] = useState(null);
    const [linktxHash, setlinkTxHash] = useState(null);

    const [error, setError] = useState(null);
    const { keypair } = useApp();
    const shareOperationLink = async () => {
        const link = `https://stellar.expert/explorer/testnet/tx/${txHashX}`;

        try {
            await Share.share({
                message: `Ver esta transacción en Stellar:\n${link}`
            });
        } catch (error) {
            console.log(error);
        }
    };
    const updateXdr = async (id, newXdr) => {
        // Aquí puedes actualizar el estado o hacer lo que necesites con el nuevo XDR
        try {

            const response = await fetch(
                `https://inez-appealable-lilly.ngrok-free.dev/transactions/${id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(
                        {
                            xdr: newXdr
                        }
                    )
                }
            );

            if (!response.ok) {
                throw new Error("Failed to update transaction");
            }

            const result = await response.json();

            console.log("Updated transaction:", result);

            return result;

        } catch (error) {
            console.error("Update error:", error);
        }
    };
    const savedb = async (txHash) => {
        let confirmUrl;
        const pushToken = await registerForPushNotificationsAsync();


        if (solicitud.type === "PAYMENT") {
            confirmUrl = "https://inez-appealable-lilly.ngrok-free.dev/confirm-payment";
        } else {
            confirmUrl = "https://inez-appealable-lilly.ngrok-free.dev/confirm-transation";
        }
        // ── IMPORTANT ── Notify your backend that creation succeeded
        try {
            const response = await fetch(confirmUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    // Add auth header if needed (token, etc.)
                },
                body: JSON.stringify({


                    txHash: txHash,
                    to: solicitud.destination,
                    from: solicitud.sourceAccount,
                    token: pushToken,
                    success: true,

                }),
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.error || "Backend confirmation failed");
            }

            console.log("Backend notified successfully");
        } catch (notifyErr) {
            console.error("Failed to notify backend:", notifyErr);
            // Decide: show warning but still mark as success?
            // or setError(notifyErr.message);
        }

    }
    const accept = async () => {
        try {
            setStatus("loading");
            setError(null);

            // Re-build the transaction object from XDR
            const tx = new StellarSdk.Transaction(
                solicitud.xdr,
                StellarSdk.Networks.TESTNET
            );

            // Sign with the user's keypair
            const hint = Buffer.from(keypair.signatureHint()).toString("hex");

            const alreadySigned = tx.signatures.some(sig =>
                Buffer.from(sig.hint()).toString("hex") === hint
            );

            if (!alreadySigned) {
                console.log("Signing transaction with keypair:", keypair.publicKey());
                tx.sign(keypair);
            } else {
                console.log("Transaction already signed with this keypair");
            }
            let totalWeight = 0;


            const accountSigners = await getRequiredSignaturesInfo();
            console.log("Total of signatures", tx.signatures.length)
            const usedHints = new Set();

            for (const sig of tx.signatures) {

                const sigHint = Buffer.from(sig.hint()).toString("hex");

                // prevent counting same signature twice
                if (usedHints.has(sigHint)) continue;

                for (const signer of accountSigners.weightedSigners) {

                    const keyHint = StrKey
                        .decodeEd25519PublicKey(signer.key)
                        .slice(-4)
                        .toString("hex");

                    console.log(`Comparing signature hint ${sigHint} with signer ${signer.key}`);

                    if (sigHint === keyHint) {

                        console.log(`Matched signer ${signer.key}`);

                        totalWeight += signer.weight;

                        usedHints.add(sigHint); // mark as counted
                    }
                }
            }

            console.log(`Total weight of signatures: ${totalWeight}, required: ${accountSigners.threshold}`);
            if (totalWeight >= accountSigners.threshold) {
                console.log("Transaction has enough signatures");
                const result = await serverhorizon.submitTransaction(tx);
                const txHash = result.hash;
                const multisigAddress = solicitud.destination; // ← the new account created
                console.log("Transaction successful with hash:", txHash);
                console.log("address multisig:", multisigAddress);
                const pushToken = await registerForPushNotificationsAsync();

                setTxHash(txHash);
                setlinkTxHash(`https://stellar.expert/explorer/testnet/tx/${txHash}`);

                setStatus("success");
                await savedb(txHash);

            } else {
                console.log("Missing signatures");
                const xdr = tx.toXDR();
                await updateXdr(solicitud.id, xdr);
                setStatus("waiting_signatures");
                return;

            }


            // Submit to Horizon



        } catch (err) {
            setStatus("error");
            console.error("Submission error:", err);

            const horizonError = err?.response?.data?.extras;
            if (horizonError) {
                console.error("Horizon result codes:", horizonError.result_codes);
                console.error("Result XDR:", horizonError.result_xdr);
                setError(`Error en Horizon: ${horizonError.result_codes?.transaction || "desconocido"}`);
            } else {
                setError(err.message || "No se pudo enviar la transacción");
            }

        }
    };
    if (status === "success") {
        return (
            <View style={styles.successContainer}>

                {/* Icono de éxito */}
                <View style={styles.successIcon}>
                    <Text style={{ color: "#fff", fontSize: 28 }}>✓</Text>
                </View>



                {/* Título */}
                <Text style={styles.successTitle}>
                    Operación firmada y enviada
                </Text>

                {/* Subtítulo */}
                <Text style={styles.successSubtitle}>
                    La operación fue firmada correctamente y enviada a la red de Stellar.
                </Text>

                {/* Tarjeta de detalles */}
                <View style={styles.detailsCard}>
                    <DetailRow label="Operación" value={solicitud.title} />
                    <DetailRow label="Activo" value={solicitud.assetCode || "XLM"} />
                    <DetailRow label="Desde" value={short(solicitud.sourceAccount)} />
                </View>

                {/* Compartir operación */}
                <TouchableOpacity
                    style={styles.secondaryBtn}
                    onPress={() => shareOperationLink()}
                >
                    <Text style={styles.secondaryText}>Compartir enlace de la operación</Text>
                </TouchableOpacity>

                {/* Acción principal */}
                <TouchableOpacity
                    style={styles.primaryBtn}
                    onPress={() => onBack()}
                >
                    <Text style={styles.primaryText}>Volver a solicitudes</Text>
                </TouchableOpacity>

            </View>
        );
    }
    if (status === "waiting_signatures") {
        return (
            <View style={styles.centered}>

                <View style={styles.pendingIcon}>
                    <Text style={styles.pendingEmoji}>🕒</Text>
                </View>

                <Text style={styles.pendingTitle}>
                    Transacción firmada
                </Text>

                <View style={styles.pendingCard}>
                    <Text style={styles.pendingText}>
                        Tu firma fue registrada correctamente.
                    </Text>

                    <Text style={styles.pendingText}>
                        Espera a que los otros miembros del grupo también firmen
                        para poder ejecutar la operación.
                    </Text>
                </View>

                <TouchableOpacity
                    style={styles.primaryBtn}
                    onPress={() => setStatus("idle")}
                    accessibilityRole="button"
                    accessibilityLabel="Cerrar mensaje"
                >
                    <Text style={styles.primaryText}>Entendido</Text>
                </TouchableOpacity>

            </View>
        );
    }
    if (status === "error") {
        return (
            <View style={styles.centered}>

                <View style={styles.errorIcon}>
                    <Text style={styles.errorEmoji}>⚠️</Text>
                </View>

                <Text style={styles.errorTitle}>
                    No se pudo enviar la operación
                </Text>

                <View style={styles.errorCard}>
                    <Text style={styles.errorText}>
                        {error}
                    </Text>
                </View>

                <TouchableOpacity
                    style={styles.primaryBtn}
                    onPress={() => setStatus("idle")}
                    accessibilityRole="button"
                    accessibilityLabel="Cerrar error"
                >
                    <Text style={styles.primaryText}>Entendido</Text>
                </TouchableOpacity>

            </View>
        );
    }

    return (
        <View style={styles.container}>

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    onPress={onBack}
                    accessibilityRole="button"
                    accessibilityLabel="Volver"
                    accessibilityHint="Regresa a la pantalla anterior"
                >
                    <Text style={styles.back}>←</Text>
                </TouchableOpacity>

                <Text style={styles.headerTitle}>
                    Detalles de la solicitud
                </Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView
                accessible
                accessibilityLabel="Pantalla de firma de operación"
                accessibilityHint="Muestra los detalles de la operación a firmar"
                contentContainerStyle={styles.content}>
                <Text style={styles.sectionTitle}>Solicitud</Text>

                <View style={styles.card}>
                    <DescripcionSimple solicitud={solicitud} />
                    <Text style={styles.sectionTitle}>
                        Detalles de la operación
                    </Text>

                    <View style={styles.card}>
                        <Row
                            label="Cuenta destino"
                            value={short(solicitud.destination)}
                        />

                        <Divider />

                        <Row
                            label="Activo"
                            value={solicitud.assetCode}
                        />

                        <Divider />

                        <Row
                            label="Cantidad"
                            value={`${solicitud.amount} ${solicitud.assetCode}`}
                        />
                    </View>
                </View>
            </ScrollView>

            {/* Footer actions */}
            <View style={styles.footer}>
                <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel="Aprobar y firmar operación"
                    accessibilityHint="Firmará la transacción y la enviará a la red Stellar"
                    style={[
                        styles.primaryBtn,
                        status === "loading" && { opacity: 0.6 },
                    ]}
                    disabled={status === "loading"}
                    onPress={accept}
                >
                    {status === "loading" ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.primaryText}>Aprobar</Text>
                    )}
                </TouchableOpacity>


                <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel="Cancelar solicitud"
                    accessibilityHint="Rechaza la operación"
                    style={styles.secondaryBtn}
                    onPress={onBack}
                >
                    <Text style={styles.secondaryText}>Cancelar</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

/* ───────── Small UI helpers ───────── */

function Row({ label, value }) {
    return (
        <View
            style={styles.row}
            accessible
            accessibilityLabel={`${label}: ${value}`}
        >
            <Text style={styles.rowLabel}>{label}</Text>
            <Text style={styles.rowValue}>{value}</Text>
        </View>
    );
}

function Divider() {
    return <View style={styles.divider} />;
}
function DetailRow({ label, value }) {
    return (
        <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>{label}</Text>
            <Text style={styles.detailValue}>{value}</Text>
        </View>
    );
}


/* ───────── Styles ───────── */

const ORANGE = "#FF8A00";
const ORANGE_LIGHT = "#FFF3E6";
const BORDER = "#ECECEC";
const TEXT = "#222";
const SUBTEXT = "#666";

const styles = StyleSheet.create({
    /* PENDING SIGNATURES */

    pendingIcon: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: ORANGE_LIGHT,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 18,
    },

    pendingEmoji: {
        fontSize: 32,
    },

    pendingTitle: {
        fontSize: 20,
        fontWeight: "700",
        color: TEXT,
        textAlign: "center",
        marginBottom: 14,
    },

    pendingCard: {
        width: "100%",
        backgroundColor: "#FFF",
        borderRadius: 14,
        padding: 18,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: BORDER,
    },

    pendingText: {
        fontSize: 14,
        lineHeight: 22,
        color: SUBTEXT,
        textAlign: "center",
        marginBottom: 6,
    },
    /* ERROR SCREEN */

    centered: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 28,
        backgroundColor: "#F8F9FB",
    },

    errorIcon: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: "#FFE9E9",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 18,
    },

    errorEmoji: {
        fontSize: 32,
    },

    errorTitle: {
        fontSize: 20,
        fontWeight: "700",
        color: TEXT,
        textAlign: "center",
        marginBottom: 14,
    },

    errorCard: {
        width: "100%",
        backgroundColor: "#FFF",
        borderRadius: 14,
        padding: 18,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: "#F2D6D6",
    },

    errorText: {
        fontSize: 14,
        lineHeight: 22,
        color: SUBTEXT,
        textAlign: "center",
    },

    /* CONTAINER */

    container: {
        flex: 1,
        backgroundColor: "#F8F9FB",
    },

    content: {
        padding: 20,
    },

    /* HEADER */

    header: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 20,
        paddingVertical: 16,
        backgroundColor: "#FFF",
        borderBottomWidth: 1,
        borderBottomColor: BORDER,
    },

    back: {
        fontSize: 20,
        marginRight: 12,
    },

    headerTitle: {
        flex: 1,
        textAlign: "center",
        fontSize: 18,
        fontWeight: "600",
        color: TEXT,
    },

    /* SECTION */

    sectionTitle: {
        fontSize: 13,
        fontWeight: "600",
        color: SUBTEXT,
        marginBottom: 10,
        textTransform: "uppercase",
        letterSpacing: 0.5,
    },

    /* CARD */

    card: {
        backgroundColor: "#FFF",
        borderRadius: 16,
        paddingHorizontal: 18,
        paddingVertical: 6,
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 6,
        elevation: 2,
    },

    row: {
        paddingVertical: 14,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    rowLabel: {
        fontSize: 14,
        color: SUBTEXT,
    },

    rowValue: {
        fontSize: 14,
        fontWeight: "600",
        color: TEXT,
        textAlign: "right",
        flex: 1,
    },

    divider: {
        height: 1,
        backgroundColor: BORDER,
    },

    /* FOOTER */

    footer: {
        padding: 20,
        gap: 12,
    },

    /* BUTTONS */

    primaryBtn: {
        backgroundColor: ORANGE,
        paddingVertical: 15,
        borderRadius: 14,
        alignItems: "center",
    },

    primaryText: {
        color: "#FFF",
        fontWeight: "600",
        fontSize: 16,
    },

    secondaryBtn: {
        borderWidth: 1,
        borderColor: ORANGE,
        paddingVertical: 15,
        borderRadius: 14,
        alignItems: "center",
    },

    secondaryText: {
        color: ORANGE,
        fontWeight: "600",
        fontSize: 15,
    },

    linkBtn: {
        paddingVertical: 12,
    },

    linkText: {
        color: ORANGE,
        fontSize: 15,
        fontWeight: "500",
    },

    /* TEXT */

    paragraph: {
        fontSize: 14,
        lineHeight: 22,
        color: TEXT,
        paddingVertical: 10,
    },

    bold: {
        fontWeight: "600",
    },

    warning: {
        fontWeight: "600",
        color: "#E53935",
    },

    /* SUCCESS SCREEN */

    successContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 24,
        backgroundColor: "#F8F9FB",
    },

    successIcon: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: ORANGE,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 20,
    },

    amount: {
        fontSize: 34,
        fontWeight: "700",
        color: TEXT,
        marginBottom: 6,
    },

    successTitle: {
        fontSize: 22,
        fontWeight: "700",
        color: TEXT,
        marginBottom: 6,
        textAlign: "center",
    },

    successSubtitle: {
        fontSize: 15,
        color: SUBTEXT,
        textAlign: "center",
        marginBottom: 24,
    },

    detailsCard: {
        width: "100%",
        backgroundColor: ORANGE_LIGHT,
        borderRadius: 14,
        padding: 18,
        marginBottom: 24,
    },

    detailRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 10,
    },

    detailLabel: {
        color: SUBTEXT,
        fontSize: 14,
    },

    detailValue: {
        fontWeight: "600",
        fontSize: 14,
        color: TEXT,
    },

    dismissBtn: {
        marginTop: 10,
    },

    dismissText: {
        color: SUBTEXT,
    }

});