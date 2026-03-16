import { registerForPushNotificationsAsync } from "@/utils/registerForPushNotificationsAsync";
import * as Notifications from "expo-notifications";
import { Href, router } from "expo-router";
import React, {
    createContext,
    ReactNode,
    useContext,
    useEffect,
    useRef,
    useState,
} from "react";
interface NotificationContextType {
    expoPushToken: string | null;
    notification: Notifications.Notification | null;
    error: Error | null;
}

const NotificationContext = createContext<NotificationContextType | undefined>(
    undefined
);

export const useNotification = () => {
    const context = useContext(NotificationContext);
    if (!context) {
        throw new Error("useNotification must be used within NotificationProvider");
    }
    return context;
};

interface NotificationProviderProps {
    children: ReactNode;
}
function toQueryParams(obj: any): Record<string, string> {
    if (!obj || typeof obj !== "object") return {};

    const result: Record<string, string> = {};

    for (const key in obj) {
        const value = obj[key];

        if (value === undefined || value === null) continue;

        result[key] =
            typeof value === "string" ? value : JSON.stringify(value);
    }

    return result;
}
export const NotificationProvider: React.FC<NotificationProviderProps> = ({
    children,
}) => {
    const [expoPushToken, setExpoPushToken] = useState<string | null>(null);
    const [notification, setNotification] =
        useState<Notifications.Notification | null>(null);
    const [error, setError] = useState<Error | null>(null);

    const notificationListener =
        useRef<Notifications.EventSubscription | null>(null);
    const responseListener =
        useRef<Notifications.EventSubscription | null>(null);

    useEffect(() => {
        registerForPushNotificationsAsync()
            .then(setExpoPushToken)
            .catch(setError);

        notificationListener.current =
            Notifications.addNotificationReceivedListener((notification) => {
                console.log("🔔 Notification received:", notification);
                setNotification(notification);
            });

        responseListener.current =
            Notifications.addNotificationResponseReceivedListener((response) => {
                const data = response.notification.request.content.data;
                console.log("📲 Notification response received:", data);
                if (!data?.screen) return;

                const params = toQueryParams(data.params);

                const query = new URLSearchParams(params).toString();
                const path = query ? `${data.screen}?${query}` : data.screen;

                router.push(path as Href);
            });

        return () => {
            notificationListener.current?.remove();
            responseListener.current?.remove();
        };
    }, []);

    return (
        <NotificationContext.Provider
            value={{ expoPushToken, notification, error }}
        >
            {children}
        </NotificationContext.Provider>
    );
};
