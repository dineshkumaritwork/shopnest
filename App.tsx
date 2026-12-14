import React from "react";
import { StatusBar } from "expo-status-bar";
import { NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import RootNavigator from "./src/Navigation/RootNavigator";
import { store, persistor } from "./src/Store";
import { UserProvider } from "./src/Components/LoginRegisterComponents/UserContext";

export default function App() {
    return (
        <SafeAreaProvider>
            <Provider store={store}>
                <PersistGate persistor={persistor}>
                    <UserProvider>
                        <NavigationContainer>
                            <StatusBar style="dark" />
                            <RootNavigator />
                        </NavigationContainer>
                    </UserProvider>
                </PersistGate>
            </Provider>
        </SafeAreaProvider>
    );
}
