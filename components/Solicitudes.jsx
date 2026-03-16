import { registerForPushNotificationsAsync } from "@/utils/registerForPushNotificationsAsync";
import * as StellarSdk from "@stellar/stellar-sdk";
import { useEffect, useState } from "react";
import {
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { parseXdrToSolicitudes } from "../utils/decoder";
import AccountCard from "./profile";
/**
 * Genera un resumen hablado accesible según el tipo de solicitud
 */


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
            return "Solicitunew Dated pendiente.";
    }
}
function RequestCard({ item, onPress }) {
    const status = getStatus(item.status);

    return (
        <TouchableOpacity
            style={styles.card}
            onPress={() =>
                onPress({
                    data: {
                        xdr: item.xdr,
                        network: StellarSdk.Networks.TESTNET,
                        id: item.id,
                        status: item.status,
                        date_created: item.date_created,
                    },
                })
            }
        >
            {/* Title + status */}
            <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>
                    {item.title} • {item.dapp}
                </Text>

                <View style={[styles.statusBadge, status.style]}>
                    <Text style={[styles.statusText, status.text]}>
                        {status.label}
                    </Text>
                </View>
            </View>

            {/* Date */}
            <Text style={styles.date}>
                {new Date(item.date_created).toLocaleString()}
            </Text>

            {/* Info grid */}
            <View style={styles.infoRow}>
                <Info label="Moneda" value={item.assetCode || "XLM"} />
                <Info label="Cantidad" value={(item.amount) || "-"} />
            </View>

            <View style={styles.infoRow}>

                <Info label="De" value={short(item.sourceAccount)} />
                <Info label="Para" value={short(item.destination)} />

            </View>
        </TouchableOpacity>
    );
}

function Info({ label, value }) {
    return (
        <View style={{ flex: 1 }}>
            <Text style={styles.infoLabel}>{label}</Text>
            <Text style={styles.infoValue}>{value}</Text>
        </View>
    );
}
const getStatus = (type) => {
    switch (type) {
        case "SUCCESS":
            return {
                label: "APROVADA",
                style: { backgroundColor: "#E6F7ED" },
                text: { color: "#1BAA55" },
            };
        case "PENDING":
            return {
                label: "PENDIENTE",
                style: { backgroundColor: "#FFF4E5" },
                text: { color: "#FF9800" },
            };

        case "REJECTED":
            return {
                label: "RECHAZADA",
                style: { backgroundColor: "#FDECEA" },
                text: { color: "#E53935" },
            };
        default:
            return {
                label: type || "UNKNOWN",
                style: { backgroundColor: "#EEE" },
                text: { color: "#666" },
            };
    }
};

export default function Solicitudes({ onSelect }) {
    const [allSolicitudes, setAllSolicitudes] = useState([]);
    const [refreshing, setRefreshing] = useState(false);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [showAccount, setShowAccount] = useState(false);
    const [tab, setTab] = useState("PENDING");
    // ✅ FILTERS GO HERE
    const pendientes = allSolicitudes.filter(s => s.status === "PENDING");
    const aprobadas = allSolicitudes.filter(s => s.status === "SUCCESS");
    const rechazadas = allSolicitudes.filter(s => s.status === "REJECTED");

    let solicitudes = allSolicitudes;

    if (tab === "PENDING") solicitudes = pendientes;
    if (tab === "SUCCESS") solicitudes = aprobadas;
    if (tab === "REJECTED") solicitudes = rechazadas;

    // Stellar SDK (Expo-safe mientras no uses streaming)
    const onRefresh = async () => {
        try {
            setRefreshing(true);

            // reload first page / refetch wallet requests
            await load(true); // pass flag if you want reset behavior

        } catch (err) {
            console.log("Refresh error:", err);
        } finally {
            setRefreshing(false);
        }
    };
    async function load() {
        const phone = await registerForPushNotificationsAsync();

        const res = await fetch(
            `https://inez-appealable-lilly.ngrok-free.dev/transactions/${encodeURIComponent(phone)}`,
            {
                method: "GET",
                headers: { "Content-Type": "application/json" },
            }
        );

        const rows = await res.json();
        console.log("Loaded solicitudes:", rows);



        const allSolicitudes = rows.transactions.flatMap((row) =>
            parseXdrToSolicitudes(
                row.xdr,
                StellarSdk.Networks.TESTNET,
                row.id,
                row.status,
                row.created_at
            )
        );
        const sorted = [...allSolicitudes].sort(
            (a, b) => new Date(b.date_created) - new Date(a.date_created)
        );
        console.log("Solicitudes parsed:", allSolicitudes);
        setAllSolicitudes(sorted);

    }

    useEffect(() => {
        load();
    }, []);

    return (
        <View style={styles.container}>
            {showAccount ? (
                <AccountCard
                    accountNumber="ACC-928371"
                    address="0xA73F...29D1"
                    guardians={[]}
                    onAddGuardian={() => console.log("Add guardian")}
                    onBack={() => {
                        console.log("Going back...");
                        setShowAccount(false);
                    }}
                />) : (
                <>
                    {/* Header */}
                    <View style={styles.header}>
                        <Text style={styles.headerTitle}>Solicitudes</Text>

                        <TouchableOpacity
                            style={styles.profileButton}
                            onPress={() => setShowAccount(true)}
                            activeOpacity={0.8}
                        >
                            <Text style={styles.profileInitial}>P</Text>
                        </TouchableOpacity>
                    </View>


                    {/* Tabs */}
                    <View style={styles.tabs}>

                        <TouchableOpacity
                            style={[styles.tab, tab === "PENDING" && styles.tabActive]}
                            onPress={() => setTab("PENDING")}
                        >
                            <Text style={[styles.tabText, tab === "PENDING" && styles.tabTextActive]}>
                                Pendientes
                            </Text>

                            <View style={styles.badge}>
                                <Text style={styles.badgeText}>{pendientes.length}</Text>
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.tab, tab === "SUCCESS" && styles.tabActive]}
                            onPress={() => setTab("SUCCESS")}
                        >
                            <Text style={[styles.tabText, tab === "SUCCESS" && styles.tabTextActive]}>
                                Aprobadas
                            </Text>

                            <View style={styles.badge}>
                                <Text style={styles.badgeText}>{aprobadas.length}</Text>
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.tab, tab === "REJECTED" && styles.tabActive]}
                            onPress={() => setTab("REJECTED")}
                        >
                            <Text style={[styles.tabText, tab === "REJECTED" && styles.tabTextActive]}>
                                Rechazadas
                            </Text>

                            <View style={styles.badge}>
                                <Text style={styles.badgeText}>{rechazadas.length}</Text>
                            </View>
                        </TouchableOpacity>

                    </View>

                    <FlatList
                        data={solicitudes}
                        keyExtractor={(item) => item.id}
                        contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
                        ItemSeparatorComponent={() => <View style={{ height: 14 }} />}
                        renderItem={({ item }) => (
                            <RequestCard item={item} onPress={onSelect} />
                        )}

                        refreshControl={
                            <RefreshControl
                                refreshing={refreshing}
                                onRefresh={onRefresh}
                                tintColor="#7B001C"   // iOS spinner color
                                colors={["#7B001C"]}  // Android spinner color
                            />
                        }
                    />
                </>
            )}


        </View>
    );
}
const ORANGE = "#FF8A00";
/* Utilidad para acortar direcciones Stellar */
const short = (v) =>
    v ? `${v.slice(0, 4)}…${v.slice(-4)}` : "";

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F5F6FA",
    },

    header: {
        paddingTop: 50,
        paddingBottom: 16,
        alignItems: "center",
        backgroundColor: "#7B001C",
    },

    headerTitle: {
        color: "#fff",
        fontSize: 20,
        fontWeight: "600",
    },

    tabs: {
        flexDirection: "row",
        backgroundColor: "#7B001C",
        paddingHorizontal: 16,
        paddingBottom: 12,
        gap: 12,
    },

    tab: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 8,
        paddingHorizontal: 14,
        borderRadius: 20,
        backgroundColor: "rgba(255,255,255,0.2)",
    },

    tabActive: {
        backgroundColor: "#fff",
    },

    tabText: {
        color: "#fff",
        fontWeight: "500",
    },

    tabTextActive: {
        color: "#7B001C",
    },

    badge: {
        marginLeft: 8,
        backgroundColor: "#E53935",
        borderRadius: 10,
        paddingHorizontal: 6,
        paddingVertical: 2,
    },

    badgeText: {
        color: "#fff",
        fontSize: 12,
        fontWeight: "600",
    },

    card: {
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 16,
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 3,
    },

    cardHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    cardTitle: {
        fontSize: 15,
        fontWeight: "600",
        color: "#111",
    },

    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 10,
    },

    statusText: {
        fontSize: 11,
        fontWeight: "700",
    },

    date: {
        color: "#888",
        marginTop: 4,
        marginBottom: 12,
        fontSize: 12,
    },

    infoRow: {
        flexDirection: "row",
        marginTop: 6,
    },

    infoLabel: {
        color: "#999",
        fontSize: 12,
    },

    infoValue: {
        color: "#111",
        fontWeight: "600",
        marginTop: 2,
    },



    container: {
        flex: 1,
        backgroundColor: "#FFF7F0",
        paddingTop: 60,
        paddingHorizontal: 20,
    },

    /* HEADER */

    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 25,
    },

    headerTitle: {
        fontSize: 26,
        fontWeight: "600",
        color: "#222",
    },

    profileButton: {
        width: 42,
        height: 42,
        borderRadius: 21,
        backgroundColor: ORANGE,
        justifyContent: "center",
        alignItems: "center",
        shadowColor: "#000",
        shadowOpacity: 0.1,
        shadowRadius: 5,
        elevation: 3,
    },

    profileInitial: {
        color: "white",
        fontSize: 18,
        fontWeight: "600",
    },

    /* TABS */

    tabs: {
        flexDirection: "row",
        backgroundColor: "#FFF",
        borderRadius: 14,
        padding: 4,
    },

    tab: {
        flex: 1,
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        paddingVertical: 10,
        borderRadius: 12,
        gap: 6,
    },

    tabActive: {
        backgroundColor: ORANGE,
    },

    tabText: {
        fontSize: 15,
        color: "#666",
        fontWeight: "500",
    },

    tabTextActive: {
        color: "white",
    },

    /* BADGE */

    badge: {
        backgroundColor: "white",
        paddingHorizontal: 7,
        paddingVertical: 2,
        borderRadius: 10,
        minWidth: 20,
        alignItems: "center",
    },

    badgeText: {
        fontSize: 12,
        fontWeight: "600",
        color: ORANGE,
    },
    tabs: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 18,
    },

    tab: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 10,
        paddingHorizontal: 14,
        borderRadius: 20,
        backgroundColor: "#F4F4F4",
        gap: 6,
    },

    tabActive: {
        backgroundColor: ORANGE,
    },

    tabText: {
        fontSize: 14,
        fontWeight: "500",
        color: "#555",
    },

    tabTextActive: {
        color: "white",
    },

    badge: {
        backgroundColor: "white",
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 10,
        minWidth: 18,
        alignItems: "center",
    },

    badgeText: {
        fontSize: 11,
        fontWeight: "600",
        color: ORANGE,
    },

});
