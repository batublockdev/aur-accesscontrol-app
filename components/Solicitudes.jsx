import { registerForPushNotificationsAsync } from "@/utils/registerForPushNotificationsAsync";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import * as StellarSdk from "@stellar/stellar-sdk";
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";
import {
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { useApp } from '../app/contextUser';
import { parseXdrToSolicitudes } from "../utils/decoder";
import SystemError from "./error404";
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
function RequestCard({ item, onPress, invitado }) {
    const status = getStatus(item.status);

    return (
        <TouchableOpacity
            style={styles.card}
            activeOpacity={0.85}
            onPress={() =>
                onPress({
                    data: {
                        xdr: item.xdr,
                        network: StellarSdk.Networks.PUBLIC,
                        id: item.id,
                        status: item.status,
                        date_created: item.date_created,
                        hash: item?.tx_hash
                    },
                })
            }
        >
            {/* 🧠 GUEST EXPLANATION */}
            {invitado && (
                <View style={styles.guestBox}>
                    <Text style={styles.guestTitle}>
                        🔍 Estás en modo invitado
                    </Text>

                    <Text style={styles.guestText}>
                        Esto es una solicitud que una aplicación envía para pedir tu{" "}
                        <Text style={styles.bold}>firma</Text>.
                    </Text>


                    <Text style={styles.guestHint}>
                        👉 Toca la tarjeta para ver más detalles antes de decidir.
                    </Text>
                </View>
            )}
            {/* Header */}
            <View style={styles.cardHeader}>
                <View style={{ flex: 1 }}>
                    <Text style={styles.cardTitle}>
                        {item.title}
                    </Text>
                    <Text style={styles.cardSubtitle}>
                        {item.dapp}
                    </Text>
                </View>

                <View style={[styles.statusBadge, status.style]}>
                    <Text style={[styles.statusText, status.text]}>
                        {status.label}
                    </Text>
                </View>
            </View>

            {/* Amount (highlighted) */}
            <Text style={styles.amount}>
                {item.amount || "-"} {item.assetCode || "XLM"}
            </Text>

            {/* Info */}
            <View style={styles.infoRow}>
                <Info label="De" value={short(item.sourceAccount)} />
                <Info label="Para" value={short(item.destination)} />
            </View>

            {/* Date */}
            <Text style={styles.date}>
                {new Date(item.date_created).toLocaleString()}
            </Text>
        </TouchableOpacity>
    );
}

function Info({ label, value }) {
    return (
        <View style={{ flex: 1 }}>
            <Text style={styles.infoLabel}>{label}</Text>
            <Text style={styles.infoValue} numberOfLines={1}>
                {value}
            </Text>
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
    const navigation = useNavigation();
    const [allSolicitudes, setAllSolicitudes] = useState([]);
    const [refreshing, setRefreshing] = useState(false);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error404, setError404] = useState(false);
    const [showAccount, setShowAccount] = useState(false);
    const { keypair, setKeypair, invitado, setinvitado, onboardingDone, setOnboardingDone } = useApp();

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

            // reload first page / refetch wallet requests
            await load(true); // pass flag if you want reset behavior

        } catch (err) {
            console.log("Refresh error:", err);
        } finally {
        }
    };
    async function load() {
        try {
            setError404(false)
            setRefreshing(true);

            console.log("Loading solicitudes");
            const phone = await registerForPushNotificationsAsync();

            const res = await fetch(
                `https://aur-api-production.up.railway.app/transactions/${encodeURIComponent(phone)}`,
                {
                    method: "GET",
                    headers: { "Content-Type": "application/json" },
                }
            );

            const rows = await res.json();
            console.log("Loaded solicitudes:", rows);

            if (invitado) {
                const fakeSolicitudes = [
                    {
                        concepto: "fake pending",
                        created_at: new Date().toISOString(),
                        from_phone: "fake_user",
                        group_id: null,
                        id: "fake-pending-id1",
                        network: "PUBLIC",
                        status: "PENDING",
                        tx_hash: null,
                        updated_at: new Date().toISOString(),
                        xdr: "AAAAAgAAAACT/RQOgtSpa6NWUjWwBwqyOZyeUWMi5TvLYResdgJmrgAAAGQDrh1SAAAAAgAAAAEAAAAAAAAAAAAAAABpvhtbAAAAAAAAAAEAAAAAAAAAAQAAAACoxHwE/qDHpamM69rR6n5C7Ejh5FRT7P0wpn0iZxNmXgAAAAFVU0RDAAAAADuZETgO/piLoKiQDrHP5E82b32+lGvtB3JA9/Yk3xXFAAAAAACYloAAAAAAAAAAAT5l+2oAAABA5fwbfDsF/KcmqQCgA7JwxoZtjPKinoOpg96U7G/sSGaaaLVnRn7ovLoFgTvuEeY3Rshr3VIb6iVTqAnfzDG7Aw=="
                    },
                    {
                        concepto: "fake success",
                        created_at: new Date().toISOString(),
                        from_phone: "fake_user",
                        group_id: 24,
                        id: "fake-success-id2",
                        network: "PUBLIC",
                        status: "SUCCESS",
                        tx_hash: "d397a8f4175fea0237a4f00cb71bf064a1621c5d28c263e3d3b80b7064ea37f0",
                        updated_at: new Date().toISOString(),
                        xdr: "AAAAAgAAAACT/RQOgtSpa6NWUjWwBwqyOZyeUWMi5TvLYResdgJmrgAAAGQDrh1SAAAAAgAAAAEAAAAAAAAAAAAAAABpvhtbAAAAAAAAAAEAAAAAAAAAAQAAAACoxHwE/qDHpamM69rR6n5C7Ejh5FRT7P0wpn0iZxNmXgAAAAFVU0RDAAAAADuZETgO/piLoKiQDrHP5E82b32+lGvtB3JA9/Yk3xXFAAAAAACYloAAAAAAAAAAAT5l+2oAAABA5fwbfDsF/KcmqQCgA7JwxoZtjPKinoOpg96U7G/sSGaaaLVnRn7ovLoFgTvuEeY3Rshr3VIb6iVTqAnfzDG7Aw=="
                    },
                    {
                        concepto: "fake rejected",
                        created_at: new Date().toISOString(),
                        from_phone: "fake_user",
                        group_id: null,
                        id: "fake-rejected-id3",
                        network: "PUBLIC",
                        status: "REJECTED",
                        tx_hash: null,
                        updated_at: new Date().toISOString(),
                        xdr: "AAAAAgAAAACT/RQOgtSpa6NWUjWwBwqyOZyeUWMi5TvLYResdgJmrgAAAGQDrh1SAAAAAgAAAAEAAAAAAAAAAAAAAABpvhtbAAAAAAAAAAEAAAAAAAAAAQAAAACoxHwE/qDHpamM69rR6n5C7Ejh5FRT7P0wpn0iZxNmXgAAAAFVU0RDAAAAADuZETgO/piLoKiQDrHP5E82b32+lGvtB3JA9/Yk3xXFAAAAAACYloAAAAAAAAAAAT5l+2oAAABA5fwbfDsF/KcmqQCgA7JwxoZtjPKinoOpg96U7G/sSGaaaLVnRn7ovLoFgTvuEeY3Rshr3VIb6iVTqAnfzDG7Aw=="
                    }
                ];

                rows.transactions = fakeSolicitudes;
            }
            const allSolicitudes = rows.transactions.flatMap((row) =>
                parseXdrToSolicitudes(
                    row.xdr,
                    StellarSdk.Networks.PUBLIC,
                    row.id,
                    row.status,
                    row.created_at,
                    row.tx_hash

                )
            );
            const sorted = [...allSolicitudes].sort(
                (a, b) => new Date(b.date_created) - new Date(a.date_created)
            );
            console.log("Solicitudes parsed:", allSolicitudes);
            setAllSolicitudes(sorted);
            setRefreshing(false);
        } catch (error) {
            console.log(error)
            setError404(true)
        }


    }
    const onExitGuest = async () => {
        try {
            const keys = [
                "guess",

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
    useEffect(() => {
        load();
    }, []);
    if (error404) {
        return <SystemError errorCode={404} onRetry={load} />
    }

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

                        <View style={styles.headerRight}>

                            {/* 🚪 EXIT GUEST MODE */}
                            {invitado && (
                                <TouchableOpacity
                                    style={styles.guestBadge}
                                    onPress={onExitGuest}
                                    activeOpacity={0.8}
                                >
                                    <Ionicons name="log-out-outline" size={14} color="#FF4D4D" />
                                    <Text style={styles.guestBadgeText}>
                                        Invitado • Salir
                                    </Text>
                                </TouchableOpacity>
                            )}

                            {/* 👤 PROFILE BUTTON */}
                            <TouchableOpacity
                                style={styles.profileButton}
                                onPress={() => setShowAccount(true)}
                                activeOpacity={0.8}
                                accessibilityRole="button"
                                accessibilityLabel="Ver mi perfil"
                            >
                                <Ionicons name="person" size={18} color="#0B0B0B" />
                            </TouchableOpacity>

                        </View>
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
                        contentContainerStyle={styles.listContent}
                        ItemSeparatorComponent={() => <View style={styles.separator} />}
                        renderItem={({ item }) => (
                            <RequestCard item={item} onPress={onSelect} invitado={invitado} />
                        )}

                        refreshControl={
                            <RefreshControl
                                refreshing={refreshing}
                                onRefresh={onRefresh}
                                tintColor="#00E705"
                                colors={["#00E705"]}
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
    headerRight: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
    },

    profileButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: "#00E705",
        justifyContent: "center",
        alignItems: "center",
    },

    guestBadge: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,

        paddingVertical: 6,
        paddingHorizontal: 10,
        borderRadius: 20,

        backgroundColor: "rgba(255,77,77,0.08)",
        borderWidth: 1,
        borderColor: "rgba(255,77,77,0.25)",
    },

    guestBadgeText: {
        color: "#FF4D4D",
        fontSize: 12,
        fontWeight: "600",
    },
    /*-----*/
    card: {
        backgroundColor: "#1A1A1A",
        borderRadius: 20,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: "#2A2A2A",
    },

    cardHeader: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 10,
    },

    cardTitle: {
        color: "#FFFFFF",
        fontSize: 15,
        fontWeight: "600",
    },

    cardSubtitle: {
        color: "#6B6B6B",
        fontSize: 13,
    },

    amount: {
        color: "#FFFFFF",
        fontSize: 20,
        fontWeight: "600",
        marginBottom: 12,
    },

    infoRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 10,
    },

    infoLabel: {
        color: "#6B6B6B",
        fontSize: 12,
        marginBottom: 2,
    },

    infoValue: {
        color: "#FFFFFF",
        fontSize: 13,
    },

    date: {
        color: "#6B6B6B",
        fontSize: 12,
        marginTop: 4,
    },

    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },

    statusText: {
        fontSize: 11,
        fontWeight: "600",
    },
    /*---*/
    container: {
        flex: 1,
        backgroundColor: "#0B0B0B",
    },

    /* ---------------- HEADER ---------------- */

    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 20,
        paddingTop: 60,
        paddingBottom: 20,
    },

    headerTitle: {
        color: "#FFFFFF",
        fontSize: 22,
        fontWeight: "600",
    },

    profileButton: {
        width: 42,
        height: 42,
        borderRadius: 21,
        backgroundColor: "#1A1A1A",
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#2A2A2A",
    },

    profileInitial: {
        color: "#00E705",
        fontSize: 16,
        fontWeight: "600",
    },

    /* ---------------- TABS ---------------- */

    tabs: {
        flexDirection: "row",
        paddingHorizontal: 16,
        marginBottom: 10,
    },

    tab: {
        flex: 1,
        paddingVertical: 10,
        borderRadius: 16,
        alignItems: "center",
        flexDirection: "row",
        justifyContent: "center",
        backgroundColor: "#1A1A1A",
        marginHorizontal: 4,
        borderWidth: 1,
        borderColor: "#2A2A2A",
    },

    tabActive: {
        backgroundColor: "rgba(0,231,5,0.15)",
        borderColor: "#00E705",
    },

    tabText: {
        color: "#A0A0A0",
        fontSize: 13,
        fontWeight: "500",
    },

    tabTextActive: {
        color: "#00E705",
        fontWeight: "600",
    },
    guestBox: {
        backgroundColor: "rgba(0,231,5,0.06)",
        borderRadius: 12,
        padding: 12,
        marginBottom: 14,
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
    /* ---------------- BADGE ---------------- */

    badge: {
        marginLeft: 6,
        backgroundColor: "#2A2A2A",
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 10,
    },

    badgeText: {
        color: "#FFFFFF",
        fontSize: 11,
        fontWeight: "600",
    },

    /* ---------------- LIST ---------------- */

    listContent: {
        padding: 16,
        paddingBottom: 100,
    },

    separator: {
        height: 14,
    },
});
