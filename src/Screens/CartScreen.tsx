import {
    View,
    Text,
    Pressable,
    FlatList,
    StyleSheet,
    Image,
} from "react-native";
import React, { useContext, useState, useMemo } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useSelector, useDispatch } from "react-redux";
import { HeadersComponent } from "../Components/HeaderComponents/HeaderComponent";
import DisplayMessage from "../Components/ProductDetails/DisplayMessage";
import { UserType } from "../Components/LoginRegisterComponents/UserContext";
import {
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
} from "../redux/CartReducer";
import { RootState } from "../Store";
import { normalizeImageUrl } from "../config/api";
import { confirmAction, formatCurrency } from "../utils/format";

const CartScreen = ({ navigation }: any) => {
    const dispatch = useDispatch();
    const { cart } = useSelector((state: RootState) => state.cart);
    const [message, setMessage] = useState("");
    const [displayMessage, setDisplayMessage] = useState(false);
    const { userId } = useContext(UserType);

    const totalAmount = useMemo(
        () =>
            Math.round(
                cart.reduce((acc, item) => acc + item.price * item.quantity, 0) *
                    100
            ) / 100,
        [cart]
    );

    const totalUnits = useMemo(
        () => cart.reduce((acc, item) => acc + item.quantity, 0),
        [cart]
    );

    const showToast = (msg: string) => {
        setMessage(msg);
        setDisplayMessage(true);
        setTimeout(() => setDisplayMessage(false), 2200);
    };

    const goToPreviousScreen = () => {
        if (navigation.canGoBack()) {
            navigation.goBack();
        } else {
            navigation.navigate("TabsStack", { screen: "Home" });
        }
    };

    const handleClearCart = () => {
        confirmAction(
            "Xóa toàn bộ giỏ hàng",
            "Bạn có chắc chắn muốn xóa tất cả sản phẩm trong giỏ hàng?",
            () => {
                dispatch(clearCart());
                showToast("Đã làm trống giỏ hàng.");
            },
            "Xóa tất cả"
        );
    };

    const proceedToCheckout = () => {
        if (cart.length === 0) {
            navigation.navigate("TabsStack", { screen: "Home" });
            return;
        }
        if (!userId) {
            navigation.navigate("UserLogin", {
                redirectTo: "Payment",
                totalAmount,
                previousScreen: "CartScreen",
            });
            return;
        }
        navigation.navigate("Payment", { totalAmount });
    };

    return (
        <SafeAreaView style={styles.container} edges={["top"]}>
            <DisplayMessage message={message} visible={displayMessage} />
            <HeadersComponent
                pageTitle="Giỏ hàng"
                cartLength={cart.length}
                gotoPrevious={goToPreviousScreen}
                showSearch={false}
            />

            {cart.length > 0 ? (
                <>
                    <View style={styles.subHeader}>
                        <Text style={styles.subHeaderText}>
                            {cart.length} mặt hàng ({totalUnits} sản phẩm)
                        </Text>
                        <Pressable onPress={handleClearCart}>
                            <Text style={styles.clearAllText}>Xóa tất cả</Text>
                        </Pressable>
                    </View>

                    <FlatList
                        data={cart}
                        keyExtractor={(item) => item._id}
                        contentContainerStyle={styles.listContent}
                        renderItem={({ item }) => {
                            const maxStock = item.stockLimit ?? 99;
                            const reachedLimit = item.quantity >= maxStock;
                            return (
                                <View style={styles.cartCard}>
                                    <Pressable
                                        onPress={() =>
                                            navigation.navigate(
                                                "productDetails",
                                                item
                                            )
                                        }
                                    >
                                        <Image
                                            source={{
                                                uri: normalizeImageUrl(
                                                    item.images?.[0]
                                                ),
                                            }}
                                            style={styles.itemThumb}
                                        />
                                    </Pressable>

                                    <View style={styles.itemBody}>
                                        <View style={styles.itemTopRow}>
                                            <Text
                                                numberOfLines={2}
                                                style={styles.itemName}
                                            >
                                                {item.name}
                                            </Text>
                                            <Pressable
                                                onPress={() => {
                                                    dispatch(
                                                        removeFromCart(item._id)
                                                    );
                                                    showToast(
                                                        `Đã xóa "${item.name}" khỏi giỏ`
                                                    );
                                                }}
                                                hitSlop={8}
                                            >
                                                <Ionicons
                                                    name="trash-outline"
                                                    size={19}
                                                    color="#EF4444"
                                                />
                                            </Pressable>
                                        </View>

                                        {(item.color || item.size) ? (
                                            <Text style={styles.itemMeta}>
                                                {[item.color, item.size]
                                                    .filter(Boolean)
                                                    .join(" • ")}
                                            </Text>
                                        ) : null}

                                        <View style={styles.itemBottomRow}>
                                            <View>
                                                <Text style={styles.unitPrice}>
                                                    {formatCurrency(item.price)}
                                                </Text>
                                                <Text style={styles.lineTotal}>
                                                    Tạm tính:{" "}
                                                    {formatCurrency(
                                                        item.price *
                                                            item.quantity
                                                    )}
                                                </Text>
                                            </View>

                                            <View style={styles.stepper}>
                                                <Pressable
                                                    onPress={() =>
                                                        dispatch(
                                                            decreaseQuantity(
                                                                item._id
                                                            )
                                                        )
                                                    }
                                                    style={styles.stepBtn}
                                                >
                                                    <Ionicons
                                                        name="remove"
                                                        size={16}
                                                        color="#0F172A"
                                                    />
                                                </Pressable>
                                                <Text style={styles.qtyText}>
                                                    {item.quantity}
                                                </Text>
                                                <Pressable
                                                    onPress={() => {
                                                        if (reachedLimit) {
                                                            showToast(
                                                                `Kho chỉ còn tối đa ${maxStock} sản phẩm`
                                                            );
                                                            return;
                                                        }
                                                        dispatch(
                                                            increaseQuantity(
                                                                item._id
                                                            )
                                                        );
                                                    }}
                                                    style={[
                                                        styles.stepBtn,
                                                        reachedLimit &&
                                                            styles.stepBtnDisabled,
                                                    ]}
                                                >
                                                    <Ionicons
                                                        name="add"
                                                        size={16}
                                                        color={
                                                            reachedLimit
                                                                ? "#94A3B8"
                                                                : "#0F172A"
                                                        }
                                                    />
                                                </Pressable>
                                            </View>
                                        </View>
                                    </View>
                                </View>
                            );
                        }}
                    />

                    <View style={styles.footer}>
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Vận chuyển</Text>
                            <Text style={styles.freeShipping}>Miễn phí</Text>
                        </View>
                        <View style={styles.summaryRow}>
                            <Text style={styles.totalLabel}>Tổng thanh toán</Text>
                            <Text style={styles.totalValue}>
                                {formatCurrency(totalAmount)}
                            </Text>
                        </View>

                        <Pressable
                            onPress={proceedToCheckout}
                            style={styles.checkoutButton}
                        >
                            <Text style={styles.checkoutText}>
                                {userId
                                    ? `Tiến hành thanh toán (${cart.length})`
                                    : "Đăng nhập để thanh toán"}
                            </Text>
                            <Ionicons
                                name="arrow-forward"
                                size={18}
                                color="#FFFFFF"
                            />
                        </Pressable>
                    </View>
                </>
            ) : (
                <View style={styles.emptyState}>
                    <View style={styles.emptyIconCircle}>
                        <Ionicons
                            name="cart-outline"
                            size={44}
                            color="#2563EB"
                        />
                    </View>
                    <Text style={styles.emptyTitle}>
                        Giỏ hàng của bạn đang trống
                    </Text>
                    <Text style={styles.emptySubtitle}>
                        Hãy khám phá các sản phẩm nổi bật và thêm vào giỏ hàng để nhận ưu đãi.
                    </Text>
                    <Pressable
                        onPress={() =>
                            navigation.navigate("TabsStack", { screen: "Home" })
                        }
                        style={styles.shopNowBtn}
                    >
                        <Text style={styles.shopNowText}>
                            Khám phá sản phẩm
                        </Text>
                    </Pressable>
                </View>
            )}
        </SafeAreaView>
    );
};

export default CartScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },
    subHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    subHeaderText: {
        fontSize: 13,
        fontWeight: "600",
        color: "#64748B",
    },
    clearAllText: {
        fontSize: 13,
        fontWeight: "700",
        color: "#EF4444",
    },
    listContent: {
        paddingHorizontal: 16,
        paddingBottom: 16,
    },
    cartCard: {
        flexDirection: "row",
        backgroundColor: "#FFFFFF",
        padding: 12,
        borderRadius: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: "#E2E8F0",
    },
    itemThumb: {
        width: 82,
        height: 82,
        borderRadius: 12,
        backgroundColor: "#F8FAFC",
    },
    itemBody: {
        flex: 1,
        marginLeft: 12,
        justifyContent: "space-between",
    },
    itemTopRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        gap: 8,
    },
    itemName: {
        flex: 1,
        fontSize: 15,
        fontWeight: "700",
        color: "#0F172A",
    },
    itemMeta: {
        fontSize: 12,
        color: "#64748B",
        marginTop: 2,
    },
    itemBottomRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-end",
        marginTop: 8,
    },
    unitPrice: {
        fontSize: 15,
        fontWeight: "800",
        color: "#2563EB",
    },
    lineTotal: {
        fontSize: 11,
        color: "#64748B",
        marginTop: 2,
    },
    stepper: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#CBD5E1",
        borderRadius: 10,
        overflow: "hidden",
    },
    stepBtn: {
        paddingHorizontal: 10,
        paddingVertical: 6,
        backgroundColor: "#F8FAFC",
    },
    stepBtnDisabled: {
        backgroundColor: "#F1F5F9",
    },
    qtyText: {
        paddingHorizontal: 12,
        fontSize: 14,
        fontWeight: "700",
        color: "#0F172A",
    },
    footer: {
        backgroundColor: "#FFFFFF",
        paddingHorizontal: 18,
        paddingTop: 14,
        paddingBottom: 18,
        borderTopWidth: 1,
        borderTopColor: "#E2E8F0",
    },
    summaryRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 8,
    },
    summaryLabel: {
        fontSize: 14,
        color: "#64748B",
    },
    freeShipping: {
        fontSize: 14,
        fontWeight: "700",
        color: "#16A34A",
    },
    totalLabel: {
        fontSize: 16,
        fontWeight: "700",
        color: "#0F172A",
    },
    totalValue: {
        fontSize: 20,
        fontWeight: "800",
        color: "#2563EB",
    },
    checkoutButton: {
        marginTop: 10,
        backgroundColor: "#2563EB",
        paddingVertical: 14,
        borderRadius: 12,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
    },
    checkoutText: {
        fontSize: 16,
        fontWeight: "700",
        color: "#FFFFFF",
    },
    emptyState: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 32,
    },
    emptyIconCircle: {
        width: 84,
        height: 84,
        borderRadius: 42,
        backgroundColor: "#EFF6FF",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 18,
    },
    emptyTitle: {
        fontSize: 19,
        fontWeight: "800",
        color: "#0F172A",
        textAlign: "center",
    },
    emptySubtitle: {
        fontSize: 14,
        color: "#64748B",
        textAlign: "center",
        lineHeight: 21,
        marginTop: 8,
        maxWidth: 340,
    },
    shopNowBtn: {
        marginTop: 22,
        backgroundColor: "#2563EB",
        paddingHorizontal: 24,
        paddingVertical: 13,
        borderRadius: 12,
    },
    shopNowText: {
        color: "#FFFFFF",
        fontSize: 15,
        fontWeight: "700",
    },
});
