import DetalleSolicitud from "@/components/DetalleSolicitud";
import Solicitudes from "@/components/Solicitudes";
import { useState } from "react";
import { View } from "react-native";
export default function App() {

    const [selected, setSelected] = useState(null);

    return (
        <View style={{ flex: 1 }}>
            {selected ? (
                <DetalleSolicitud solicitud={selected}
                    onBack={() => setSelected(null)}
                />
            ) : (
                <Solicitudes onSelect={setSelected} />
            )}
        </View>
    );
}
