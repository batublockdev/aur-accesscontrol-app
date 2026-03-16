import DetalleSolicitud from "@/components/DetalleSolicitud";
import { router, useLocalSearchParams } from "expo-router";

export default function DetalleSolicitudScreen() {
    const params = useLocalSearchParams();

    console.log("Received params in DetalleSolicitudScreen:", params);

    const solicitud = params?.data
        ? JSON.parse(String(params.data))
        : null;


    return (
        <DetalleSolicitud
            data={solicitud}
            onBack={() => router.back()}
        />
    );
}