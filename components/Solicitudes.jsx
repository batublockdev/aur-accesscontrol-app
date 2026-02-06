import * as StellarSdk from "@stellar/stellar-sdk";
import { useEffect, useState } from "react";
import {
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

/**
 * Genera un resumen hablado accesible según el tipo de solicitud
 */
function parseXdrToSolicitudes(xdr, network) {
    const tx = StellarSdk.TransactionBuilder.fromXDR(
        xdr,
        network
    );

    return tx.operations.map((op, index) => {
        switch (op.type) {
            case "payment":
                return {
                    id: `${tx.source}-${index}`,
                    xdr: xdr,
                    type: "PAYMENT",
                    title: "Pago",
                    dapp: "Stellar",
                    sourceAccount: tx.source,
                    destination: op.destination,
                    amount: op.amount,
                    assetCode:
                        op.asset.isNative()
                            ? "XLM"
                            : op.asset.code,
                    assetIssuer:
                        op.asset.isNative()
                            ? null
                            : op.asset.issuer,
                };

            case "changeTrust":
                return {
                    id: `${tx.source}-${index}`,
                    xdr: xdr,

                    type: "CHANGE_TRUST",
                    title: "Trustline",
                    dapp: "Stellar",
                    sourceAccount: tx.source,
                    assetCode: op.line.code,
                    assetIssuer: op.line.issuer,
                    limit: op.limit,
                };

            case "invokeHostFunction":
                return {
                    id: `${tx.source}-${index}`,
                    xdr: xdr,

                    type: "INVOKE_CONTRACT",
                    title: "Contrato",
                    dapp: "Soroban",
                    sourceAccount: tx.source,
                };

            default:
                return {
                    id: `${tx.source}-${index}`,
                    xdr: xdr,

                    type: "UNKNOWN",
                    title: "Operación",
                    dapp: "Stellar",
                };
        }
    });
}

function solicitudSpokenSummary(s) {
    switch (s.type) {
        case "CHANGE_TRUST":
            return `Solicitud para agregar el activo ${s.assetCode}.
Emitido por otra organización.
Al abrir, podrás revisar los detalles antes de aprobar.`;

        case "PAYMENT":
            return `Solicitud de pago.
Esta acción enviará dinero desde tu cuenta.
Al abrir, podrás revisar los detalles antes de aprobar.`;

        case "INVOKE_CONTRACT":
            return `Solicitud para ejecutar una acción automática.
Esta acción puede mover fondos o cambiar tu cuenta.
Abre solo si confías en la aplicación.`;

        default:
            return "Solicitud pendiente.";
    }
}

export default function Solicitudes({ onSelect }) {
    const [solicitudes, setSolicitudes] = useState([]);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    // Stellar SDK (Expo-safe mientras no uses streaming)
    async function load() {
        const res = await fetch("http://192.168.1.4:3000/transactions");
        const rows = await res.json();
        console.log("Loaded solicitudes:", rows);


        const allSolicitudes = rows.flatMap((row) =>
            parseXdrToSolicitudes(
                row.xdr,
                StellarSdk.Networks.TESTNET
            )
        );

        console.log("Solicitudes parsed:", allSolicitudes);
        setSolicitudes(allSolicitudes);
    }

    useEffect(() => {
        load();
    }, []);

    return (
        <View style={styles.container}>
            {/* Encabezado */}
            <View
                style={styles.header}
                accessible
                accessibilityRole="header"
            >
                <Text style={styles.headerTitle}>Solicitudes</Text>
            </View>

            <Text style={styles.sectionLabel}>
                Solicitudes de Stellar
            </Text>

            <FlatList
                data={solicitudes}
                keyExtractor={(item) => item.id}
                ItemSeparatorComponent={() => <View style={styles.separator} />}
                contentContainerStyle={{ paddingBottom: 80 }}
                onScroll={({ nativeEvent }) => {
                    const { layoutMeasurement, contentOffset, contentSize } = nativeEvent;

                    const isCloseToBottom =
                        layoutMeasurement.height + contentOffset.y >=
                        contentSize.height - 40;

                    if (isCloseToBottom) {
                        load();
                    }
                }}
                scrollEventThrottle={16}
                ListFooterComponent={
                    loading ? (
                        <Text style={{ color: "#000000", padding: 16, textAlign: "center" }}>
                            Loading more…
                        </Text>
                    ) : null
                }
                renderItem={({ item }) => {
                    const spokenLabel = `${item.title}. Aplicación ${item.dapp}. ${solicitudSpokenSummary(item)}`;

                    return (
                        <TouchableOpacity
                            style={styles.row}
                            onPress={() => onSelect(item)}
                            accessibilityRole="button"
                            accessibilityLabel={spokenLabel}
                            accessibilityHint="Toca dos veces para ver los detalles de esta solicitud"
                        >
                            <View style={styles.left}>
                                {/* Icono decorativo */}
                                <View style={styles.icon}>
                                    <Text style={styles.iconText}>
                                        {item.type === "CHANGE_TRUST" ? "≋" : "✦"}
                                    </Text>
                                </View>

                                <View style={{ maxWidth: 220 }}>
                                    <Text style={styles.title}>{item.title}</Text>
                                    <Text style={styles.subtitle}>{item.dapp}</Text>

                                    {item.type === "CHANGE_TRUST" && (
                                        <Text style={styles.meta}>
                                            Activo {item.assetCode} • Emisor{" "}
                                            {short(item.assetIssuer)}
                                        </Text>
                                    )}
                                </View>
                            </View>

                            {/* Chevron */}
                            <Text style={styles.chevron}>›</Text>
                        </TouchableOpacity>
                    );
                }}
            />
        </View>
    );
}

/* Utilidad para acortar direcciones Stellar */
const short = (v) =>
    v ? `${v.slice(0, 4)}…${v.slice(-4)}` : "";

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#fff" },

    header: {
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: "#eee",
    },
    headerTitle: {
        fontSize: 17,
        fontWeight: "600",
        textAlign: "center",
    },

    sectionLabel: {
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 8,
        fontSize: 14,
        fontWeight: "600",
        color: "#555",
    },

    row: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: 16,
        backgroundColor: "#fafafa",
        borderRadius: 12,
        marginHorizontal: 16,
    },

    left: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },

    icon: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: "#E6F4F1",
        alignItems: "center",
        justifyContent: "center",
    },
    iconText: {
        color: "#0E5F55",
        fontWeight: "700",
        fontSize: 16,
    },

    title: {
        fontSize: 15,
        fontWeight: "500",
    },
    subtitle: {
        fontSize: 13,
        color: "#666",
        marginTop: 2,
    },
    meta: {
        fontSize: 12,
        color: "#888",
        marginTop: 4,
    },

    chevron: {
        fontSize: 20,
        color: "#999",
    },

    separator: {
        height: 12,
    },
});
