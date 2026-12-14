import { Alert, Platform } from "react-native";

export { formatCurrency, calculateDiscountPercent } from "./price";

export const showAlert = (title: string, message?: string, onOk?: () => void): void => {
    if (Platform.OS === "web" && typeof window !== "undefined") {
        window.alert(message ? `${title}\n\n${message}` : title);
        onOk?.();
        return;
    }
    Alert.alert(title, message, [{ text: "OK", onPress: onOk }]);
};

export const confirmAction = (
    title: string,
    message: string,
    onConfirm: () => void,
    confirmLabel = "Xác nhận"
): void => {
    if (Platform.OS === "web" && typeof window !== "undefined") {
        if (window.confirm(`${title}\n\n${message}`)) {
            onConfirm();
        }
        return;
    }
    Alert.alert(title, message, [
        { text: "Hủy", style: "cancel" },
        { text: confirmLabel, style: "destructive", onPress: onConfirm },
    ]);
};
