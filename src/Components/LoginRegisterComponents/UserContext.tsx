import React, { createContext, useState, useEffect, useCallback, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface UserAddress {
    _id?: string;
    firstName: string;
    lastName: string;
    email?: string;
    mobileNo: string;
    address: string;
    deliveryInfo?: string;
    region: string;
    city: string;
    isDefault?: boolean;
}

export interface AuthUserProfile {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    mobileNo: string;
    deliveryInfo?: UserAddress[];
}

interface IUserContext {
    userId: string | null;
    user: AuthUserProfile | null;
    token: string | null;
    isHydrated: boolean;
    setUserId: (id: string | null) => void;
    login: (userData: AuthUserProfile, authToken?: string | null) => Promise<void>;
    updateUser: (userData: AuthUserProfile) => Promise<void>;
    logout: () => Promise<void>;
}

const STORAGE_USER_KEY = "userData";
const STORAGE_TOKEN_KEY = "authToken";

const defaultValue: IUserContext = {
    userId: null,
    user: null,
    token: null,
    isHydrated: false,
    setUserId: () => {},
    login: async () => {},
    updateUser: async () => {},
    logout: async () => {},
};

const UserType = createContext<IUserContext>(defaultValue);

const UserProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<AuthUserProfile | null>(null);
    const [userId, setUserId] = useState<string | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [isHydrated, setIsHydrated] = useState(false);

    useEffect(() => {
        const hydrateAuth = async () => {
            try {
                const [rawUser, savedToken] = await Promise.all([
                    AsyncStorage.getItem(STORAGE_USER_KEY),
                    AsyncStorage.getItem(STORAGE_TOKEN_KEY),
                ]);

                if (rawUser) {
                    const parsed = JSON.parse(rawUser);
                    const profile: AuthUserProfile | null = parsed?.user || parsed;
                    if (profile && profile._id) {
                        setUser(profile);
                        setUserId(profile._id);
                    }
                    if (!savedToken && parsed?.token) {
                        setToken(parsed.token);
                    }
                }
                if (savedToken) {
                    setToken(savedToken);
                }
            } catch (err) {
                console.warn("Failed to hydrate auth state:", err);
            } finally {
                setIsHydrated(true);
            }
        };

        hydrateAuth();
    }, []);

    const login = useCallback(async (userData: AuthUserProfile, authToken?: string | null) => {
        setUser(userData);
        setUserId(userData._id);
        await AsyncStorage.setItem(STORAGE_USER_KEY, JSON.stringify(userData));
        if (authToken) {
            setToken(authToken);
            await AsyncStorage.setItem(STORAGE_TOKEN_KEY, authToken);
        }
    }, []);

    const updateUser = useCallback(async (userData: AuthUserProfile) => {
        setUser(userData);
        setUserId(userData._id);
        await AsyncStorage.setItem(STORAGE_USER_KEY, JSON.stringify(userData));
    }, []);

    const logout = useCallback(async () => {
        setUser(null);
        setUserId(null);
        setToken(null);
        await Promise.all([
            AsyncStorage.removeItem(STORAGE_USER_KEY),
            AsyncStorage.removeItem(STORAGE_TOKEN_KEY),
        ]);
    }, []);

    return (
        <UserType.Provider
            value={{
                userId,
                user,
                token,
                isHydrated,
                setUserId,
                login,
                updateUser,
                logout,
            }}
        >
            {children}
        </UserType.Provider>
    );
};

export { UserType, UserProvider };
