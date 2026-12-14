import React, { useState, useEffect, useCallback, useMemo, useContext } from "react";
import {
    View,
    Text,
    Pressable,
    StyleSheet,
    ActivityIndicator,
    ScrollView,
    TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { RootStackScreenProps } from "../Navigation/RootNavigator";
import { RootState } from "../Store";
import { clearCart } from "../redux/CartReducer";
import { UserAddress, UserType } from "../Components/LoginRegisterComponents/UserContext";
import { API_BASE_URL } from "../config/api";
import { formatCurrency } from "../utils/format";

const PAYMENT_METHODS = [
    {
        id: "Ví điện tử",
        title: "Ví điện tử (MoMo / ZaloPay)",
        subtitle: "Xác nhận thanh toán tức thì, miễn phí giao dịch",
        icon: "wallet-outline" as const,
    },
    {
        id: "Thẻ ngân hàng",
        title: "Thẻ ngân hàng / Quốc tế",
        subtitle: "Hỗ trợ Visa, Mastercard, Napas bảo mật 3D-Secure",
        icon: "card-outline" as const,
    },
    {
        id: "Tiền mặt khi nhận hàng",
        title: "Thanh toán khi nhận hàng (COD)",
        subtitle: "Kiểm tra sản phẩm trước khi thanh toán",
        icon: "cash-outline" as const,
    },
];

const PaymentScreen = ({
    navigation,
    route,
}: RootStackScreenProps<"Payment">) => {
    const dispatch = useDispatch();
    const { cart, totalPrice } = useSelector((state: RootState) => state.cart);
    const { user, userId, token, updateUser } = useContext(UserType);

    const [selectedMethod, setSelectedMethod] = useState<string>(
        PAYMENT_METHODS[0].id
    );
    const [loading, setLoading] = useState(false);
    const [errorText, setErrorText] = useState<string | null>(null);
    const [completedOrder, setCompletedOrder] = useState<any | null>(null);

    const defaultAddr: UserAddress | undefined =
        user?.deliveryInfo?.find((a) => a.isDefault) || user?.deliveryInfo?.[0];

    const [shipping, setShipping] = useState({
        firstName: defaultAddr?.firstName || user?.firstName || "",
        lastName: defaultAddr?.lastName || user?.lastName || "",
        mobileNo: defaultAddr?.mobileNo || user?.mobileNo || "",
        address: defaultAddr?.address || defaultAddr?.deliveryInfo || "",
        region: defaultAddr?.region || "",
        city: defaultAddr?.city || "TP. Hồ Chí Minh",
        note: "",
    });

    useEffect(() => {
        if (user && !shipping.firstName && !shipping.lastName) {
            const addr =
                user.deliveryInfo?.find((a) => a.isDefault) ||
                user.deliveryInfo?.[0];
            setShipping((prev) => ({
                ...prev,
                firstName: addr?.firstName || user.firstName || "",
                lastName: addr?.lastName || user.lastName || "",
                mobileNo: addr?.mobileNo || user.mobileNo || "",
                address: addr?.address || addr?.deliveryInfo || prev.address,
                region: addr?.region || prev.region,
                city: addr?.city || prev.city,
            }));
        }
    }, [shipping.firstName, shipping.lastName, user]);

    const effectiveTotal = useMemo(() => {
        if (cart.length > 0) return totalPrice;
        return route.params?.totalAmount || 0;
    }, [cart.length, route.params?.totalAmount, totalPrice]);

    const applySavedAddress = (addr: UserAddress) => {
        setShipping((prev) => ({
            ...prev,
            firstName: addr.firstName || user?.firstName || "",
            lastName: addr.lastName || user?.lastName || "",
            mobileNo: addr.mobileNo || user?.mobileNo || "",
            address: addr.address || addr.deliveryInfo || "",
            region: addr.region || "",
            city: addr.city || "",
        }));
    };

    const handlePlaceOrder = useCallback(async () => {
        setErrorText(null);

        if (cart.length === 0) {
            setErrorText("Giỏ hàng của bạn hiện đang trống.");
            return;
        }
        if (
            !shipping.firstName.trim() ||
            !shipping.lastName.trim() ||
            !shipping.mobileNo.trim() ||
            !shipping.address.trim() ||
            !shipping.city.trim()
        ) {
            setErrorText(
                "Vui lòng nhập đầy đủ họ tên, số điện thoại, địa chỉ và tỉnh/thành phố nhận hàng."
            );
            return;
        }
        if (!selectedMethod) {
            setErrorText("Vui lòng chọn phương thức thanh toán.");
            return;
        }

        setLoading(true);
        try {
            const headers = token
                ? { Authorization: `Bearer ${token}` }
                : undefined;

            const orderPayload = {
                userId: userId || undefined,
                items: cart.map((item) => ({
                    productId: item._id,
                    name: item.name,
                    price: item.price,
                    quantity: item.quantity,
                    image: item.images?.[0] || "",
                    color: item.color || "",
                    size: item.size || "",
                })),
                shippingAddress: {
                    firstName: shipping.firstName.trim(),
                    lastName: shipping.lastName.trim(),
                    email: user?.email || "",
                    mobileNo: shipping.mobileNo.trim(),
                    address: shipping.address.trim(),
                    region: shipping.region.trim(),
                    city: shipping.city.trim(),
                },
                paymentMethod: selectedMethod,
                note: shipping.note.trim(),
            };

            const res = await axios.post(
                `${API_BASE_URL}/order/createOrder`,
                orderPayload,
                { headers }
            );

            // Auto-save address to user profile if user had no saved addresses yet
            if (
                userId &&
                (!user?.deliveryInfo || user.deliveryInfo.length === 0)
            ) {
                const addrRes = await axios
                    .post(
                        `${API_BASE_URL}/user/address/${userId}`,
                        orderPayload.shippingAddress,
                        { headers }
                    )
                    .catch(() => null);
                if (addrRes?.data?.user) {
                    await updateUser(addrRes.data.user);
                }
            }

            dispatch(clearCart());
            await AsyncStorage.removeItem("totalAmount");
            setCompletedOrder(res.data.order);
        } catch (err) {
            const msg = axios.isAxiosError(err)
                ? err.response?.data?.error ||
                  err.response?.data?.message ||
                  "Không thể hoàn tất đơn hàng."
                : "Đã xảy ra lỗi khi thanh toán.";
            setErrorText(msg);
        } finally {
            setLoading(false);
        }
    }, [
        cart,
        dispatch,
        selectedMethod,
        shipping,
        token,
        updateUser,
        user?.deliveryInfo,
        user?.email,
        userId,
    ]);

    if (completedOrder) {
        return (
            <SafeAreaView style={styles.root}>
                <ScrollView contentContainerStyle={styles.receiptContainer}>
                    <View style={styles.receiptCard}>
                        <View style={styles.successCircle}>
                            <Ionicons
                                name="checkmark-circle"
                                size={56}
                                color="#16A34A"
                            />
                        </View>
                        <Text style={styles.receiptTitle}>
                            Đặt hàng thành công!
                        </Text>
                        <Text style={styles.receiptCode}>
                            Mã đơn: {completedOrder.orderCode}
                        </Text>

                        <View style={styles.receiptInfoBox}>
                            <View style={styles.receiptRow}>
                                <Text style={styles.receiptLabel}>
                                    Tổng thanh toán
                                </Text>
                                <Text style={styles.receiptAmount}>
                                    {formatCurrency(completedOrder.totalAmount)}
                                </Text>
                            </View>
                            <View style={styles.receiptRow}>
                                <Text style={styles.receiptLabel}>
                                    Phương thức
                                </Text>
                                <Text style={styles.receiptVal}>
                                    {completedOrder.paymentMethod}
                                </Text>
                            </View>
                            <View style={styles.receiptRow}>
                                <Text style={styles.receiptLabel}>
                                    Người nhận
                                </Text>
                                <Text style={styles.receiptVal}>
                                    {completedOrder.shippingAddress.firstName}{" "}
                                    {completedOrder.shippingAddress.lastName} (
                                    {completedOrder.shippingAddress.mobileNo})
                                </Text>
                            </View>
                            <View style={styles.receiptRow}>
                                <Text style={styles.receiptLabel}>
                                    Giao tới
                                </Text>
                                <Text
                                    style={[
                                        styles.receiptVal,
                                        { textAlign: "right", flex: 1, marginLeft: 12 },
                                    ]}
                                >
                                    {completedOrder.shippingAddress.address},{" "}
                                    {completedOrder.shippingAddress.city}
                                </Text>
                            </View>
                        </View>

                        <Pressable
                            onPress={() =>
                                navigation.replace("TabsStack", { screen: "Home" })
                            }
                            style={styles.primaryBtn}
                        >
                            <Text style={styles.primaryBtnText}>
                                Tiếp tục mua sắm
                            </Text>
                        </Pressable>

                        <Pressable
                            onPress={() =>
                                navigation.replace("TabsStack", {
                                    screen: "Home",
                                })
                            }
                            style={styles.secondaryBtn}
                        >
                            <Text style={styles.secondaryBtnText}>
                                Tiếp tục mua sắm
                            </Text>
                        </Pressable>
                    </View>
                </ScrollView>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.root}>
            <View style={styles.headerRow}>
                <Pressable
                    onPress={() =>
                        navigation.canGoBack()
                            ? navigation.goBack()
                            : navigation.replace("TabsStack", { screen: "Cart" })
                    }
                    style={styles.backBtn}
                >
                    <Ionicons name="arrow-back" size={22} color="#0F172A" />
                </Pressable>
                <Text style={styles.headerTitle}>Xác nhận & Thanh toán</Text>
                <View style={{ width: 38 }} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                {errorText ? (
                    <View style={styles.errorBanner}>
                        <Ionicons
                            name="alert-circle"
                            size={18}
                            color="#DC2626"
                        />
                        <Text style={styles.errorBannerText}>{errorText}</Text>
                    </View>
                ) : null}

                {/* Shipping Address */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>
                        1. Thông tin giao hàng
                    </Text>

                    {user?.deliveryInfo && user.deliveryInfo.length > 0 ? (
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            style={{ marginBottom: 12 }}
                        >
                            {user.deliveryInfo.map((addr, i) => (
                                <Pressable
                                    key={addr._id || i}
                                    onPress={() => applySavedAddress(addr)}
                                    style={styles.savedAddrChip}
                                >
                                    <Ionicons
                                        name="bookmark-outline"
                                        size={13}
                                        color="#2563EB"
                                    />
                                    <Text style={styles.savedAddrChipText}>
                                        {addr.address || addr.deliveryInfo},{" "}
                                        {addr.city}
                                    </Text>
                                </Pressable>
                            ))}
                        </ScrollView>
                    ) : null}

                    <View style={styles.rowInputs}>
                        <TextInput
                            placeholder="Họ *"
                            value={shipping.firstName}
                            onChangeText={(t) =>
                                setShipping((p) => ({ ...p, firstName: t }))
                            }
                            style={[styles.input, { flex: 1 }]}
                        />
                        <TextInput
                            placeholder="Tên *"
                            value={shipping.lastName}
                            onChangeText={(t) =>
                                setShipping((p) => ({ ...p, lastName: t }))
                            }
                            style={[styles.input, { flex: 1 }]}
                        />
                    </View>

                    <TextInput
                        placeholder="Số điện thoại người nhận *"
                        value={shipping.mobileNo}
                        onChangeText={(t) =>
                            setShipping((p) => ({ ...p, mobileNo: t }))
                        }
                        keyboardType="phone-pad"
                        style={styles.input}
                    />

                    <TextInput
                        placeholder="Số nhà, tên đường, phường/xã *"
                        value={shipping.address}
                        onChangeText={(t) =>
                            setShipping((p) => ({ ...p, address: t }))
                        }
                        style={styles.input}
                    />

                    <View style={styles.rowInputs}>
                        <TextInput
                            placeholder="Quận / Huyện"
                            value={shipping.region}
                            onChangeText={(t) =>
                                setShipping((p) => ({ ...p, region: t }))
                            }
                            style={[styles.input, { flex: 1 }]}
                        />
                        <TextInput
                            placeholder="Tỉnh / Thành phố *"
                            value={shipping.city}
                            onChangeText={(t) =>
                                setShipping((p) => ({ ...p, city: t }))
                            }
                            style={[styles.input, { flex: 1 }]}
                        />
                    </View>

                    <TextInput
                        placeholder="Ghi chú giao hàng (tùy chọn)"
                        value={shipping.note}
                        onChangeText={(t) =>
                            setShipping((p) => ({ ...p, note: t }))
                        }
                        style={styles.input}
                    />
                </View>

                {/* Payment Method */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>
                        2. Phương thức thanh toán
                    </Text>

                    {PAYMENT_METHODS.map((m) => {
                        const active = selectedMethod === m.id;
                        return (
                            <Pressable
                                key={m.id}
                                onPress={() => setSelectedMethod(m.id)}
                                style={[
                                    styles.methodOption,
                                    active && styles.methodOptionActive,
                                ]}
                            >
                                <View
                                    style={[
                                        styles.methodIconBox,
                                        active && styles.methodIconBoxActive,
                                    ]}
                                >
                                    <Ionicons
                                        name={m.icon}
                                        size={20}
                                        color={active ? "#2563EB" : "#64748B"}
                                    />
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.methodTitle}>
                                        {m.title}
                                    </Text>
                                    <Text style={styles.methodSubtitle}>
                                        {m.subtitle}
                                    </Text>
                                </View>
                                <Ionicons
                                    name={
                                        active
                                            ? "radio-button-on"
                                            : "radio-button-off"
                                    }
                                    size={20}
                                    color={active ? "#2563EB" : "#CBD5E1"}
                                />
                            </Pressable>
                        );
                    })}
                </View>

                {/* Order Summary */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>
                        3. Tóm tắt đơn hàng ({cart.length} mặt hàng)
                    </Text>
                    {cart.map((item) => (
                        <View key={item._id} style={styles.orderLine}>
                            <Text
                                numberOfLines={1}
                                style={styles.orderLineName}
                            >
                                {item.name} × {item.quantity}
                            </Text>
                            <Text style={styles.orderLinePrice}>
                                {formatCurrency(item.price * item.quantity)}
                            </Text>
                        </View>
                    ))}
                    <View style={styles.divider} />
                    <View style={styles.orderLine}>
                        <Text style={styles.totalLabel}>Tổng thanh toán</Text>
                        <Text style={styles.totalAmount}>
                            {formatCurrency(effectiveTotal)}
                        </Text>
                    </View>
                </View>

                <Pressable
                    style={[styles.payButton, loading && { opacity: 0.7 }]}
                    onPress={handlePlaceOrder}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#FFFFFF" />
                    ) : (
                        <>
                            <Ionicons
                                name="shield-checkmark-outline"
                                size={20}
                                color="#FFFFFF"
                            />
                            <Text style={styles.payButtonText}>
                                Đặt hàng ngay • {formatCurrency(effectiveTotal)}
                            </Text>
                        </>
                    )}
                </Pressable>
            </ScrollView>
        </SafeAreaView>
    );
};

export default PaymentScreen;

const styles = StyleSheet.create({
    root: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },
    headerRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    backBtn: {
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E2E8F0",
        alignItems: "center",
        justifyContent: "center",
    },
    headerTitle: {
        fontSize: 17,
        fontWeight: "800",
        color: "#0F172A",
    },
    scrollContent: {
        padding: 16,
        paddingBottom: 32,
        gap: 14,
    },
    errorBanner: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        backgroundColor: "#FEF2F2",
        borderWidth: 1,
        borderColor: "#FECACA",
        borderRadius: 12,
        padding: 12,
    },
    errorBannerText: {
        flex: 1,
        color: "#DC2626",
        fontSize: 13,
        fontWeight: "600",
    },
    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        padding: 16,
        borderWidth: 1,
        borderColor: "#E2E8F0",
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: "800",
        color: "#0F172A",
        marginBottom: 12,
    },
    savedAddrChip: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        backgroundColor: "#EFF6FF",
        borderWidth: 1,
        borderColor: "#BFDBFE",
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 999,
        marginRight: 8,
    },
    savedAddrChipText: {
        fontSize: 12,
        fontWeight: "600",
        color: "#1D4ED8",
    },
    rowInputs: {
        flexDirection: "row",
        gap: 10,
    },
    input: {
        backgroundColor: "#F8FAFC",
        borderWidth: 1,
        borderColor: "#CBD5E1",
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 14,
        color: "#0F172A",
        marginBottom: 10,
    },
    methodOption: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        padding: 13,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        marginBottom: 10,
    },
    methodOptionActive: {
        borderColor: "#2563EB",
        backgroundColor: "#EFF6FF",
    },
    methodIconBox: {
        width: 40,
        height: 40,
        borderRadius: 10,
        backgroundColor: "#F1F5F9",
        alignItems: "center",
        justifyContent: "center",
    },
    methodIconBoxActive: {
        backgroundColor: "#DBEAFE",
    },
    methodTitle: {
        fontSize: 14,
        fontWeight: "700",
        color: "#0F172A",
    },
    methodSubtitle: {
        fontSize: 12,
        color: "#64748B",
        marginTop: 2,
    },
    orderLine: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 8,
    },
    orderLineName: {
        flex: 1,
        fontSize: 13,
        color: "#334155",
        marginRight: 10,
    },
    orderLinePrice: {
        fontSize: 13,
        fontWeight: "700",
        color: "#0F172A",
    },
    divider: {
        height: 1,
        backgroundColor: "#E2E8F0",
        marginVertical: 10,
    },
    totalLabel: {
        fontSize: 16,
        fontWeight: "800",
        color: "#0F172A",
    },
    totalAmount: {
        fontSize: 20,
        fontWeight: "800",
        color: "#2563EB",
    },
    payButton: {
        backgroundColor: "#2563EB",
        paddingVertical: 16,
        borderRadius: 14,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        shadowColor: "#1D4ED8",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 4,
    },
    payButtonText: {
        color: "#FFFFFF",
        fontWeight: "800",
        fontSize: 16,
    },
    receiptContainer: {
        padding: 20,
        flexGrow: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    receiptCard: {
        width: "100%",
        maxWidth: 460,
        backgroundColor: "#FFFFFF",
        borderRadius: 22,
        padding: 24,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        alignItems: "center",
    },
    successCircle: {
        marginBottom: 12,
    },
    receiptTitle: {
        fontSize: 22,
        fontWeight: "800",
        color: "#0F172A",
    },
    receiptCode: {
        fontSize: 14,
        fontWeight: "700",
        color: "#2563EB",
        marginTop: 4,
        marginBottom: 18,
    },
    receiptInfoBox: {
        width: "100%",
        backgroundColor: "#F8FAFC",
        borderRadius: 14,
        padding: 14,
        gap: 10,
        marginBottom: 20,
    },
    receiptRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
    },
    receiptLabel: {
        fontSize: 13,
        color: "#64748B",
    },
    receiptVal: {
        fontSize: 13,
        fontWeight: "700",
        color: "#0F172A",
    },
    receiptAmount: {
        fontSize: 16,
        fontWeight: "800",
        color: "#16A34A",
    },
    primaryBtn: {
        width: "100%",
        backgroundColor: "#2563EB",
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: "center",
        marginBottom: 10,
    },
    primaryBtnText: {
        color: "#FFFFFF",
        fontSize: 15,
        fontWeight: "700",
    },
    secondaryBtn: {
        width: "100%",
        backgroundColor: "#EFF6FF",
        paddingVertical: 13,
        borderRadius: 12,
        alignItems: "center",
    },
    secondaryBtnText: {
        color: "#2563EB",
        fontSize: 15,
        fontWeight: "700",
    },
});
