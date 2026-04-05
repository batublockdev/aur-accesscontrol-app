import { useApp } from '@/app/contextUser';
import { horizonErrorMessages } from "@/components/error";
import { registerForPushNotificationsAsync } from "@/utils/registerForPushNotificationsAsync";
import * as StellarSdk from "@stellar/stellar-sdk";
import { Networks, StrKey } from "@stellar/stellar-sdk";
import * as Linking from "expo-linking";
import { useEffect, useState } from "react";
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
    "https://horizon.stellar.org",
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
        case "PATH_PAYMENT_STRICT_SEND": {
            const spokenText = `
Esta aplicación quiere enviar ${solicitud.sendAmount} ${solicitud.sendAsset}.
Los fondos serán convertidos a ${solicitud.destAsset} y enviados a ${solicitud.destination}.
El receptor recibirá al menos ${solicitud.destMin} ${solicitud.destAsset}.
La operación puede usar activos intermedios para completar el intercambio.
    `;

            return (
                <Text
                    style={styles.paragraph}
                    accessible
                    accessibilityRole="text"
                    accessibilityLabel={spokenText}
                >
                    Esta aplicación quiere{" "}
                    <Text style={styles.bold}>enviar un pago con conversión</Text>.
                    {"\n\n"}
                    Se enviarán{" "}
                    <Text style={styles.bold}>
                        {solicitud.sendAmount} {solicitud.sendAsset}
                    </Text>{" "}
                    desde tu cuenta.
                    {"\n\n"}
                    Los fondos serán convertidos a{" "}
                    <Text style={styles.bold}>
                        {solicitud.destAsset}
                    </Text>{" "}
                    y enviados a{" "}
                    <Text style={styles.bold}>
                        {solicitud.destination}
                    </Text>.
                    {"\n\n"}
                    El destinatario recibirá al menos{" "}
                    <Text style={styles.bold}>
                        {solicitud.destMin} {solicitud.destAsset}
                    </Text>.
                    {"\n\n"}
                    <Text style={styles.warning}>Importante:</Text> esta operación puede
                    usar <Text style={styles.bold}>activos intermedios</Text> para
                    completar el intercambio en la red.
                </Text>
            );
        }
        case "CREATE_ACCOUNT": {
            const spokenText = `
Esta aplicación quiere crear una nueva cuenta en la red Stellar.
La cuenta que se creará es ${solicitud.destination}.
Se enviarán ${solicitud.amount} XLM para activarla.
Crear una cuenta requiere un balance mínimo en Stellar.
    `;

            return (
                <Text
                    style={styles.paragraph}
                    accessible
                    accessibilityRole="text"
                    accessibilityLabel={spokenText}
                >
                    Esta aplicación quiere{" "}
                    <Text style={styles.bold}>crear una nueva cuenta</Text> en la red
                    Stellar.
                    {"\n\n"}
                    La nueva cuenta será{" "}
                    <Text style={styles.bold}>{solicitud.destination}</Text>.
                    {"\n\n"}
                    Para activarla se enviarán{" "}
                    <Text style={styles.bold}>
                        {solicitud.amount} XLM
                    </Text>.
                    {"\n\n"}
                    <Text style={styles.warning}>Importante:</Text> crear una cuenta en
                    Stellar requiere un{" "}
                    <Text style={styles.bold}>balance mínimo</Text> para que la cuenta
                    exista en la red.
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
                    {/* 🔹 QUICK SUMMARY (scan fast) */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Acción</Text>
                        <Text style={styles.sectionValue}>
                            Enviar{" "}
                            <Text style={styles.highlight}>
                                {solicitud.amount} {solicitud.assetCode}
                            </Text>
                        </Text>
                    </View>

                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Destino</Text>
                        <Text style={styles.sectionValue}>
                            {short(solicitud.destination)}
                        </Text>
                    </View>



                    {/* 🔹 FULL EXPLANATION (your original content) */}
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
                        desde tu cuenta a otra cuenta en la red.
                    </Text>

                    <Text style={styles.paragraph}>
                        Esta herramienta{" "}
                        <Text style={styles.bold}>
                            solo firma la operación
                        </Text>{" "}
                        y no controla tus fondos.
                    </Text>

                    {/* 🔹 WARNING (visually strong) */}
                    <View style={styles.warningBox}>
                        <Text style={styles.warning}>
                            Después de firmar, la transacción{" "}
                            <Text style={styles.bold}>no se puede deshacer</Text> y será
                            enviada a la red Stellar.
                        </Text>
                    </View>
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
    const [status, setStatus] = useState("idle");
    // idle | loading | success | error
    const [txHashX, setTxHash] = useState(null);
    const [linktxHash, setlinkTxHash] = useState(null);

    const [error, setError] = useState(null);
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

    const realData = data?.data ?? data;

    console.log("DetalleSolicitud received data:", realData);
    /*if (realData.status == "SUCCESS") {
        setStatus("success");
        setlinkTxHash(`https://stellar.expert/explorer/public/tx/${realData.tx_hash}`);
    }
    if (realData.status == "REJECTED") {
        setStatus("rejected");
    }*/
    const solicitud = parseXdrToSolicitudes(
        realData.xdr,
        StellarSdk.Networks.PUBLIC,
        realData.id,
        realData.status,
        realData.date_created,
        realData.hash
    )[0];

    useEffect(() => {
        if (realData.status == "SUCCESS") {
            setStatus("success");
            setlinkTxHash(`https://stellar.expert/explorer/public/tx/${solicitud.tx_hash}`);
            console.log("ccc", solicitud)
        }
        if (realData.status == "REJECTED") {
            setStatus("rejected");
        }
    }, []);


    const { keypair, invitado } = useApp();
    const shareOperationLink = async () => {
        const link = `https://stellar.expert/explorer/public/tx/${txHashX}`;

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
                `https://aur-api-production.up.railway.app/transactions/${id}`,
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
    const savedb = async (txHash, success) => {
        let confirmUrl;
        let pushToken;
        try{

             pushToken = await registerForPushNotificationsAsync();
        }catch{
            pushToken="x";
        }


        if (solicitud.type === "PAYMENT" || success == false) {
            confirmUrl = "https://aur-api-production.up.railway.app/confirm-payment";
        } else if (solicitud.type === "CREATE_ACCOUNT") {
            confirmUrl = "https://aur-api-production.up.railway.app/confirm-creation";

        } else {
            confirmUrl = "https://aur-api-production.up.railway.app/confirm-transation";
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
                    success: success,
                    id: solicitud.id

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
    const TxReject = async () => {
        try {
            setStatus("loading");
            setError(null);

            await savedb("x", false);
            onBack();
        } catch (err) {
            setStatus("error");
            setError(err.message || "Intentalo de nuevo");
        }
    };
    const accept = async () => {
        try {
            setStatus("loading");
            setError(null);

            // Re-build the transaction object from XDR
            console.log("Solicitud xdr", solicitud.xdr);
            const cleanXdr = solicitud.xdr.trim().replace(/\s/g, "");

            /*const tx = new StellarSdk.Transaction(
                solicitud.xdr,
                Networks.PUBLIC
            );*/
            const tx = StellarSdk.TransactionBuilder.fromXDR(
                solicitud.xdr,
                Networks.PUBLIC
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

                setTxHash(txHash);
                setlinkTxHash(`https://stellar.expert/explorer/public/tx/${txHash}`);

                setStatus("success");
                await savedb(txHash, true);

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
                const code = horizonError.result_codes.transaction;

                const message =
                    horizonErrorMessages[code] ||
                    "⚠️ Ocurrió un error inesperado.";

                setError(message);
                console.error("Horizon result codes:", horizonError.result_codes);
                console.error("Result XDR:", horizonError.result_xdr);
            } else {
                setError(err.message || "No se pudo enviar la transacción");
            }

        }
    };
    if (status === "success") {
        const openExplorer = () => {
            if (!linktxHash) return;

            const url = linktxHash;
            Linking.openURL(url);
        };

        return (
            <View style={styles.stateContainer}>

                <View style={[styles.iconCircle, styles.successCircle]}>
                    <Text style={styles.iconText}>✓</Text>
                </View>

                <Text style={styles.stateTitle}>
                    Operación enviada
                </Text>

                <Text style={styles.stateSubtitle}>
                    La operación fue firmada y enviada correctamente a la red.
                </Text>

                {/* 🔗 VIEW ON EXPLORER */}
                {solicitud?.tx_hash && (
                    <TouchableOpacity
                        style={styles.outlineBtn}
                        onPress={openExplorer}
                    >
                        <Text style={styles.outlineText}>
                            Ver en el explorador
                        </Text>
                    </TouchableOpacity>
                )}

                {/* SHARE */}
                <TouchableOpacity
                    style={styles.secondaryBtn}
                    onPress={shareOperationLink}
                >
                    <Text style={styles.secondaryText}>
                        Compartir operación
                    </Text>
                </TouchableOpacity>

                {/* BACK */}
                <TouchableOpacity
                    style={styles.primaryBtn}
                    onPress={onBack}
                >
                    <Text style={styles.primaryText}>Volver</Text>
                </TouchableOpacity>

            </View>
        );
    }
    if (status === "rejected") {
        return (
            <View style={styles.stateContainer}>

                {/* ICON */}
                <View style={[styles.iconCircle, styles.errorCircle]}>
                    <Text style={styles.iconText}>✕</Text>
                </View>

                {/* TITLE */}
                <Text style={styles.stateTitle}>
                    Operación rechazada
                </Text>

                {/* MESSAGE */}
                <Text style={styles.stateSubtitle}>
                    La operación no fue firmada ni enviada a la red.
                </Text>



                {/* OPTIONAL REASON */}
                {solicitud?.reason && (
                    <View style={styles.reasonBox}>
                        <Text style={styles.reasonLabel}>Motivo:</Text>
                        <Text style={styles.reasonText}>
                            {solicitud.reason}
                        </Text>
                    </View>
                )}


                <TouchableOpacity
                    style={styles.primaryBtn}
                    onPress={onBack}
                >
                    <Text style={styles.primaryText}>
                        Volver
                    </Text>
                </TouchableOpacity>

            </View>
        );
    }
    if (status === "waiting_signatures") {
        return (
            <View style={styles.stateContainer}>

                <View style={[styles.iconCircle, styles.pendingCircle]}>
                    <Text style={styles.iconText}>⏳</Text>
                </View>

                <Text style={styles.stateTitle}>
                    Firma registrada
                </Text>

                <View style={styles.card}>
                    <Text style={styles.paragraph}>
                        Tu firma fue registrada correctamente.
                    </Text>

                    <Text style={styles.paragraph}>
                        Espera a que los demás firmantes aprueben la operación.
                    </Text>
                </View>

                <TouchableOpacity
                    style={styles.primaryBtn}
                    onPress={() => {
                        setStatus("idle");
                        onBack();
                    }}
                >
                    <Text style={styles.primaryText}>Entendido</Text>
                </TouchableOpacity>

            </View>
        );
    }
    if (status === "error") {
        return (
            <View style={styles.stateContainer}>

                <View style={[styles.iconCircle, styles.errorCircle]}>
                    <Text style={styles.iconText}>!</Text>
                </View>

                <Text style={styles.stateTitle}>
                    No se pudo completar
                </Text>

                <View style={styles.errorCard}>
                    <Text style={styles.errorText}>{error}</Text>
                </View>

                <TouchableOpacity
                    style={styles.primaryBtn}
                    onPress={() => setStatus("idle")}
                >
                    <Text style={styles.primaryText}>Intentar de nuevo</Text>
                </TouchableOpacity>

            </View>
        );
    }

    return (
        <View style={styles.container}>

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={onBack}>
                    <Text style={styles.back}>←</Text>
                </TouchableOpacity>

                <Text style={styles.headerTitle}>
                    Confirmar operación
                </Text>

                <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={styles.content}>

                {/* 🧠 GUEST EXPLANATION */}
                {invitado && (
                    <View style={styles.guestBox}>
                        <Text style={styles.guestTitle}>
                            🔍 Modo invitado
                        </Text>

                        <Text style={styles.guestText}>
                            Aquí normalmente podrías{" "}
                            <Text style={styles.bold}>aprobar o rechazar</Text> una operación.
                        </Text>

                        <Text style={styles.guestText}>
                            Al aprobar, estarías dando tu{" "}
                            <Text style={styles.bold}>firma</Text> para ejecutar la acción en la red.
                        </Text>

                        <Text style={styles.guestHint}>
                            👉 En modo invitado no puedes firmar, esto es solo una demostración.
                        </Text>
                    </View>
                )}

                <Text style={styles.sectionTitle}>Resumen</Text>

                <View style={styles.card}>
                    <DescripcionSimple solicitud={solicitud} />
                </View>

            </ScrollView>

            {/* Footer */}
            <View style={styles.footer}>

                <TouchableOpacity
                    style={[
                        styles.primaryBtn,
                        (status === "loading" || invitado) && { opacity: 0.5 }
                    ]}
                    disabled={status === "loading" || invitado}
                    onPress={accept}
                >
                    {status === "loading" ? (
                        <ActivityIndicator color="#0B0B0B" />
                    ) : (
                        <Text style={styles.primaryText}>
                            {invitado ? "Aprobar (deshabilitado)" : "Aprobar"}
                        </Text>
                    )}
                </TouchableOpacity>

                <TouchableOpacity
                    style={[
                        styles.secondaryBtn,
                        invitado && { opacity: 0.5 }
                    ]}
                    disabled={invitado}
                    onPress={TxReject}
                >
                    <Text style={styles.secondaryText}>
                        {invitado ? "Rechazar (deshabilitado)" : "Rechazar"}
                    </Text>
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


const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#0B0B0B",
    },
    guestBox: {
        backgroundColor: "rgba(0,231,5,0.06)",
        borderRadius: 12,
        padding: 12,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: "rgba(0,231,5,0.15)",
    },

    guestTitle: {
        color: "#00E705",
        fontSize: 13,
        fontWeight: "600",
        marginBottom: 6,
    },

    guestText: {
        color: "#A0A0A0",
        fontSize: 13,
        marginBottom: 4,
        lineHeight: 18,
    },

    guestHint: {
        color: "#6B6B6B",
        fontSize: 12,
        marginTop: 4,
    },
    outlineBtn: {
        height: 50,
        borderRadius: 25,
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#00E705",
        marginBottom: 10,
        paddingHorizontal: 20,
    },

    outlineText: {
        color: "#00E705",
        fontSize: 14,
        fontWeight: "600",
    },
    stateContainer: {
        flex: 1,
        backgroundColor: "#0B0B0B",

        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 24,
    },

    iconCircle: {
        width: 70,
        height: 70,
        borderRadius: 35,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 20,
    },

    successCircle: {
        backgroundColor: "rgba(0,231,5,0.15)",
    },

    pendingCircle: {
        backgroundColor: "#1A1A1A",
    },

    errorCircle: {
        backgroundColor: "rgba(255,77,77,0.15)",
    },

    iconText: {
        color: "#FFFFFF",
        fontSize: 28,
        fontWeight: "600",
    },

    stateTitle: {
        color: "#FFFFFF",
        fontSize: 22,
        fontWeight: "600",
        marginBottom: 10,
        textAlign: "center",
    },

    stateSubtitle: {
        color: "#A0A0A0",
        fontSize: 14,
        textAlign: "center",
        marginBottom: 20,
    },

    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingTop: 5,
        paddingHorizontal: 20,
        marginBottom: 10,
    },

    headerTitle: {
        color: "#FFFFFF",
        fontSize: 18,
        fontWeight: "600",
    },

    back: {
        color: "#FFFFFF",
        fontSize: 20,
    },

    content: {
        padding: 20,
        paddingBottom: 120,
    },

    sectionTitle: {
        color: "#6B6B6B",
        fontSize: 13,
        marginBottom: 8,
    },

    card: {
        backgroundColor: "#1A1A1A",
        borderRadius: 16,
        padding: 14,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: "#2A2A2A",
    },

    footer: {
        padding: 20,
        borderTopWidth: 1,
        paddingBottom: 60,
        borderColor: "#2A2A2A",
    },

    primaryBtn: {
        backgroundColor: "#00E705",
        height: 56,
        borderRadius: 28,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 10,
        padding: 10,
    },

    primaryText: {
        color: "#0B0B0B",
        fontSize: 16,
        fontWeight: "600",
    },

    secondaryBtn: {
        height: 56,
        borderRadius: 28,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#1A1A1A",
        borderWidth: 1,
        borderColor: "#2A2A2A",
        padding: 10,
        marginBottom: 5,

    },

    secondaryText: {
        color: "#FFFFFF",
        fontSize: 15,
    },

    errorCard: {
        backgroundColor: "rgba(255,77,77,0.08)",
        padding: 14,
        borderRadius: 14,
        marginBottom: 20,
    },

    errorText: {
        color: "#FF4D4D",
        textAlign: "center",
    },

    paragraph: {
        color: "#A0A0A0",
        fontSize: 14,
        lineHeight: 22,
        marginBottom: 10,
    },
    /*------*/
    paragraph: {
        color: "#A0A0A0",
        fontSize: 14,
        lineHeight: 22,
        marginBottom: 12,
    },

    bold: {
        color: "#FFFFFF",
        fontWeight: "600",
    },

    highlight: {
        color: "#00E705",
        fontWeight: "600",
    },

    section: {
        backgroundColor: "#1A1A1A",
        borderRadius: 16,
        padding: 14,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: "#2A2A2A",
    },

    sectionTitle: {
        color: "#6B6B6B",
        fontSize: 12,
        marginBottom: 4,
    },

    sectionValue: {
        color: "#FFFFFF",
        fontSize: 14,
        fontWeight: "600",
    },

    warningBox: {
        backgroundColor: "rgba(255,77,77,0.08)",
        borderRadius: 14,
        padding: 12,
        borderWidth: 1,
        borderColor: "rgba(255,77,77,0.2)",
        marginTop: 10,
    },

    warning: {
        color: "#FF4D4D",
        fontSize: 13,
        lineHeight: 20,
    },

});