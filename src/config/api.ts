import { Platform } from "react-native";
import Constants from "expo-constants";

const resolveApiBaseUrl = (): string => {
    const envUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
    if (envUrl) {
        return envUrl.replace(/\/+$/, "");
    }

    if (Platform.OS === "web" && typeof window !== "undefined" && window.location?.hostname) {
        return `http://${window.location.hostname}:9000`;
    }

    const hostUri = Constants.expoConfig?.hostUri;
    if (hostUri) {
        const host = hostUri.split(":")[0];
        if (host && host !== "localhost" && host !== "127.0.0.1") {
            return `http://${host}:9000`;
        }
    }

    if (Platform.OS === "android") {
        return "http://10.0.2.2:9000";
    }

    return "http://localhost:9000";
};

export const API_BASE_URL = resolveApiBaseUrl();

export const FALLBACK_PRODUCT_IMAGE =
    "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=800&q=80";

export const normalizeImageUrl = (rawUrl?: string): string => {
    if (!rawUrl || typeof rawUrl !== "string" || !rawUrl.trim()) {
        return FALLBACK_PRODUCT_IMAGE;
    }

    const trimmed = rawUrl.trim();
    if (trimmed.startsWith("/assets/")) {
        return `${API_BASE_URL}${trimmed}`;
    }

    // Rewrite hardcoded localhost or legacy LAN development hosts to active API_BASE_URL
    return trimmed.replace(
        /^https?:\/\/(localhost|127\.0\.0\.1|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+):9000/i,
        API_BASE_URL
    );
};

export const normalizeImageList = (images?: string[]): string[] => {
    if (!Array.isArray(images) || images.length === 0) {
        return [FALLBACK_PRODUCT_IMAGE];
    }
    const cleaned = images
        .filter((img): img is string => typeof img === "string" && img.trim().length > 0)
        .map(normalizeImageUrl);
    return cleaned.length > 0 ? cleaned : [FALLBACK_PRODUCT_IMAGE];
};
