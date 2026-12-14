import React, { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
    createNativeStackNavigator,
    NativeStackScreenProps,
} from "@react-navigation/native-stack";
import { NavigatorScreenParams } from "@react-navigation/native";
import OnBoardingScreen from "../Screens/OnboardingScreen";
import TabsNavigator, { TabsStackParams } from "./TabsNavigation";
import ProductDetails from "../Screens/ProductDetails";
import CartScreen from "../Screens/CartScreen";
import PaymentScreen from "../Screens/PaymentScreen";
import UserAuth from "../Screens/LoginRegisterScreen";
import { ProductListParams } from "../TypesCheck/productCartTypes";

export const ONBOARDING_SEEN_KEY = "hasSeenOnboardingV1";

export type RootStackParams = {
    OnBoardingScreen: undefined;
    TabsStack: NavigatorScreenParams<TabsStackParams> | undefined;
    productDetails: ProductListParams;
    Cart: Partial<ProductListParams> | undefined;
    Payment: { totalAmount: number };
    UserLogin:
        | {
              email?: string;
              password?: string;
              confirmPassword?: string;
              firstName?: string;
              lastName?: string;
              mobileNo?: string;
              screenTitle?: string;
              redirectTo?: "Payment";
              totalAmount?: number;
              previousScreen?: string;
          }
        | undefined;
};

const RootStack = createNativeStackNavigator<RootStackParams>();

export type RootStackScreenProps<T extends keyof RootStackParams> =
    NativeStackScreenProps<RootStackParams, T>;

const RootNavigator = () => {
    const [initialRoute, setInitialRoute] = useState<keyof RootStackParams | null>(null);

    useEffect(() => {
        AsyncStorage.getItem(ONBOARDING_SEEN_KEY)
            .then((seen) => {
                setInitialRoute(seen === "true" ? "TabsStack" : "OnBoardingScreen");
            })
            .catch(() => {
                setInitialRoute("OnBoardingScreen");
            });
    }, []);

    if (!initialRoute) {
        return (
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#F8FAFC" }}>
                <ActivityIndicator size="large" color="#2563EB" />
            </View>
        );
    }

    return (
        <RootStack.Navigator
            initialRouteName={initialRoute}
            screenOptions={{ headerShown: false }}
        >
            <RootStack.Screen name="OnBoardingScreen" component={OnBoardingScreen} />
            <RootStack.Screen name="TabsStack" component={TabsNavigator} />
            <RootStack.Screen name="productDetails" component={ProductDetails} />
            <RootStack.Screen name="Cart" component={CartScreen} />
            <RootStack.Screen name="Payment" component={PaymentScreen} />
            <RootStack.Screen name="UserLogin" component={UserAuth} />
        </RootStack.Navigator>
    );
};

export default RootNavigator;
