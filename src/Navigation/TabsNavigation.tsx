import React from "react";
import {
    BottomTabScreenProps,
    createBottomTabNavigator,
} from "@react-navigation/bottom-tabs";
import { CompositeScreenProps } from "@react-navigation/native";
import { useSelector } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import { RootStackParams, RootStackScreenProps } from "./RootNavigator";
import HomeScreen from "../Screens/HomeScreen";
import CartScreen from "../Screens/CartScreen";
import { RootState } from "../Store";
import { ProductListParams } from "../TypesCheck/productCartTypes";

export type TabsStackParams = {
    Home: undefined;
    Cart: Partial<ProductListParams> | undefined;
};

export type TabsStackScreenProps<T extends keyof TabsStackParams> =
    CompositeScreenProps<
        BottomTabScreenProps<TabsStackParams, T>,
        RootStackScreenProps<keyof RootStackParams>
    >;

const TabsStack = createBottomTabNavigator<TabsStackParams>();

const TabsNavigator = () => {
    const cartCount = useSelector((state: RootState) => state.cart.cart.length);

    return (
        <TabsStack.Navigator
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: "#2563EB",
                tabBarInactiveTintColor: "#64748B",
                tabBarLabelStyle: {
                    fontSize: 12,
                    fontWeight: "600",
                    marginBottom: 4,
                },
                tabBarStyle: {
                    height: 62,
                    paddingTop: 6,
                    backgroundColor: "#FFFFFF",
                    borderTopColor: "#E2E8F0",
                    borderTopWidth: 1,
                },
            }}
        >
            <TabsStack.Screen
                name="Home"
                component={HomeScreen}
                options={{
                    tabBarLabel: "Trang chủ",
                    tabBarIcon: ({ focused, color }) => (
                        <Ionicons
                            name={focused ? "home" : "home-outline"}
                            size={23}
                            color={color}
                        />
                    ),
                }}
            />
            <TabsStack.Screen
                name="Cart"
                component={CartScreen}
                options={{
                    tabBarLabel: "Giỏ hàng",
                    tabBarBadge: cartCount > 0 ? cartCount : undefined,
                    tabBarBadgeStyle: {
                        backgroundColor: "#EF4444",
                        color: "#FFFFFF",
                        fontSize: 11,
                        fontWeight: "700",
                    },
                    tabBarIcon: ({ focused, color }) => (
                        <Ionicons
                            name={focused ? "cart" : "cart-outline"}
                            size={24}
                            color={color}
                        />
                    ),
                }}
            />
                    ),
                }}
            />
        </TabsStack.Navigator>
    );
};

export default TabsNavigator;
