import { useApp } from '@/app/contextUser';
import * as StellarSdk from "@stellar/stellar-sdk";
import { useState } from "react";
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";
/* ───────── Descripción simple ───────── */
import { Share } from "react-native";

const serverhorizon = new StellarSdk.Horizon.Server(
    "https://horizon-testnet.stellar.org",
);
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

        case "PAYMENT": {
            const spokenText = `
Esta aplicación quiere enviar dinero desde tu cuenta.
Si apruebas, el dinero saldrá de tu cuenta y se enviará a otra persona.
Esta acción no se puede deshacer.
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
                        enviar un pago desde tu cuenta
                    </Text>.
                    {"\n\n"}
                    Al aprobar,{" "}
                    <Text style={styles.bold}>
                        el dinero saldrá de tu cuenta
                    </Text>{" "}
                    y se enviará a otra persona o servicio.
                    {"\n\n"}
                    <Text style={styles.warning}>Importante:</Text> una vez
                    enviado,{" "}
                    <Text style={styles.bold}>
                        el pago no se puede deshacer
                    </Text>.
                </Text>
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

export default function DetalleSolicitud({ solicitud, onBack }) {

    const [status, setStatus] = useState("idle");
    // idle | loading | success | error
    const [txHash, setTxHash] = useState(null);
    const [linktxHash, setlinkTxHash] = useState(null);

    const [error, setError] = useState(null);
    const { keypair } = useApp();
    const reject = () => (
        <Text style={styles.paragraph}>
            Tipo de solicitud no reconocido.
        </Text>
    );
    const accept = async () => {
        try {

            const ky = StellarSdk.Keypair.fromSecret("SCVDWXJ5VAMHQGHKYQU7VFAFJ2QAJBB7XES6IO6L5ZYVCEWKYYG3QGV3");
            setStatus("loading");
            setError(null);

            const tx = new StellarSdk.Transaction(
                solicitud.xdr,
                StellarSdk.Networks.TESTNET
            );

            tx.sign(ky);

            const result = await serverhorizon.submitTransaction(tx);

            setTxHash(result.hash);
            setlinkTxHash(`https://stellar.expert/explorer/testnet/tx/${result.hash}`);
            setStatus("success");
        } catch (err) {
            const data = err?.response?.data;

            console.error("❌ Horizon error");

            if (data) {
                console.error("Result XDR:", data.extras?.result_xdr);
                console.error("Result codes:", data.extras?.result_codes);
                console.error("Envelope XDR:", data.extras?.envelope_xdr);
            } else {
                console.error(err);
            }

            throw err;
        }
    }
    if (status === "success") {
        return (
            <View style={styles.centered}>
                <Text style={styles.successTitle}>
                    ✅ Transacción enviada
                </Text>

                <Text style={styles.paragraph}>
                    Tu transacción fue enviada correctamente a la red Stellar.
                </Text>


                <TouchableOpacity
                    style={styles.linkBtn}
                    onPress={() =>
                        Share.share({
                            message: `Transacción Stellar:\n${linktxHash}`,
                            url: linktxHash,
                        })
                    }
                >
                    <Text style={styles.linkText}>
                        Compartir enlace
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.primaryBtn}
                    onPress={onBack}
                >
                    <Text style={styles.primaryText}>OK</Text>
                </TouchableOpacity>
            </View>
        );
    }
    if (status === "error") {
        return (
            <View style={styles.centered}>
                <Text style={styles.errorTitle}>
                    ❌ Error al enviar
                </Text>

                <Text style={styles.paragraph}>
                    {error}
                </Text>

                <TouchableOpacity
                    style={styles.primaryBtn}
                    onPress={() => setStatus("idle")}
                >
                    <Text style={styles.primaryText}>OK</Text>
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

            <ScrollView contentContainerStyle={styles.content}>
                <Text style={styles.sectionTitle}>Solicitud</Text>

                <View style={styles.card}>
                    <Row label="Tipo" value={solicitud.title} />
                    <Divider />
                    <Row label="Aplicación" value={solicitud.dapp} />

                    {solicitud.sourceAccount && (
                        <>
                            <Divider />
                            <Row
                                label="Cuenta origen"
                                value={short(solicitud.sourceAccount)}
                            />
                        </>
                    )}

                    <Divider />
                    <DescripcionSimple solicitud={solicitud} />
                </View>
            </ScrollView>

            {/* Footer actions */}
            <View style={styles.footer}>
                <TouchableOpacity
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
                    style={styles.secondaryBtn}
                    accessibilityRole="button"
                    accessibilityLabel="Rechazar solicitud"
                >
                    <Text style={styles.secondaryText}>Rechazar</Text>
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

/* ───────── Utils ───────── */

const short = (v) =>
    v ? `${v.slice(0, 4)}…${v.slice(-4)}` : "";

/* ───────── Styles ───────── */

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#fff" },

    header: {
        flexDirection: "row",
        alignItems: "center",
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: "#eee",
    },
    back: { fontSize: 20 },
    headerTitle: {
        flex: 1,
        textAlign: "center",
        fontSize: 17,
        fontWeight: "600",
    },

    content: { padding: 16 },

    sectionTitle: {
        fontSize: 14,
        fontWeight: "600",
        marginBottom: 8,
        color: "#555",
    },

    card: {
        backgroundColor: "#fafafa",
        borderRadius: 12,
        paddingHorizontal: 16,
    },

    row: {
        paddingVertical: 14,
        flexDirection: "row",
        justifyContent: "space-between",
        gap: 16,
    },
    rowLabel: { color: "#666", fontSize: 14 },
    rowValue: {
        fontSize: 14,
        fontWeight: "500",
        textAlign: "right",
        flex: 1,
    },

    divider: { height: 1, backgroundColor: "#eee" },

    footer: { padding: 16, gap: 12 },

    primaryBtn: {
        backgroundColor: "#0E5F55",
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: "center",
        width: "100%",
    },
    primaryText: { color: "#fff", fontWeight: "600", fontSize: 15 },

    secondaryBtn: {
        borderWidth: 1,
        borderColor: "#0E5F55",
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: "center",
    },
    secondaryText: {
        color: "#0E5F55",
        fontWeight: "600",
        fontSize: 15,
    },
    centered: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 24,
        gap: 16,
    },

    successTitle: {
        fontSize: 20,
        fontWeight: "600",
        color: "#0E5F55",
    },

    errorTitle: {
        fontSize: 20,
        fontWeight: "600",
        color: "#C0392B",
    },

    linkBtn: {
        paddingVertical: 12,
    },

    linkText: {
        color: "#1B7AF5",
        fontSize: 15,
        fontWeight: "500",
    },


    paragraph: {
        fontSize: 14,
        lineHeight: 20,
        color: "#333",
        paddingVertical: 12,
    },
    bold: { fontWeight: "600", color: "#000" },
    warning: { fontWeight: "600", color: "#C0392B" },
});
