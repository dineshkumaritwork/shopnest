import {
    View,
    Image,
    Text,
    ScrollView,
    Pressable,
    StyleSheet,
    useWindowDimensions,
} from "react-native";
import React, { useState, useCallback, useMemo, useContext } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useDispatch, useSelector } from "react-redux";
import { RootStackScreenProps } from "../Navigation/RootNavigator";
import { HeadersComponent } from "../Components/HeaderComponents/HeaderComponent";
import DisplayMessage from "../Components/ProductDetails/DisplayMessage";
import { RootState } from "../Store";
import { addToCart } from "../redux/CartReducer";
import { toggleWishlist } from "../redux/WishlistReducer";
import { normalizeImageList } from "../config/api";
import { calculateDiscountPercent, formatCurrency } from "../utils/format";
import { UserType } from "../Components/LoginRegisterComponents/UserContext";

const ProductDetails = ({
    navigation,
    route,
}: RootStackScreenProps<"productDetails">) => {
    const product = route.params;
    const {
        _id,
        name,
        price,
        oldPrice,
        inStock,
        color,
        size,
        description,
        quantity,
    } = product;

    const { width } = useWindowDimensions();
    const { user } = useContext(UserType);
    const dispatch = useDispatch();
    const cart = useSelector((state: RootState) => state.cart.cart);
    const wishlist = useSelector((state: RootState) => state.wishlist.items);

    const gallery = useMemo(
        () => normalizeImageList(product.images),
        [product.images]
    );
    const [selectedImgIndex, setSelectedImgIndex] = useState(0);
    const [selectedQty, setSelectedQty] = useState(1);
    const [message, setMessage] = useState("");
    const [displayMessage, setDisplayMessage] = useState(false);

    const showToast = useCallback((msg: string) => {
        setMessage(msg);
        setDisplayMessage(true);
        setTimeout(() => setDisplayMessage(false), 2500);
    }, []);

    const cartItem = useMemo(
        () => cart.find((item) => item._id === _id),
        [cart, _id]
    );
    const isWishlisted = useMemo(
        () => wishlist.some((item) => item._id === _id),
        [wishlist, _id]
    );

    const availableStock = Math.max(0, quantity ?? 0);
    const isAvailable = inStock !== false && availableStock > 0;
    const discountPercent = calculateDiscountPercent(price, oldPrice);

    const handleAddToCart = useCallback(() => {
        if (!isAvailable) {
            showToast("Sản phẩm hiện đã hết hàng.");
            return;
        }
        dispatch(
            addToCart({
                ...product,
                images: gallery,
                addQty: selectedQty,
            })
        );
        showToast(`Đã thêm ${selectedQty} sản phẩm vào giỏ hàng!`);
    }, [dispatch, gallery, isAvailable, product, selectedQty, showToast]);

    const handleBuyNow = useCallback(() => {
        if (!isAvailable) {
            showToast("Sản phẩm hiện đã hết hàng.");
            return;
        }
        if (!cartItem) {
            dispatch(
                addToCart({
                    ...product,
                    images: gallery,
                    addQty: selectedQty,
                })
            );
        }
        navigation.navigate("TabsStack", { screen: "Cart" });
    }, [cartItem, dispatch, gallery, isAvailable, navigation, product, selectedQty, showToast]);

    const handleToggleWishlist = useCallback(() => {
        dispatch(toggleWishlist({ ...product, images: gallery }));
        showToast(
            isWishlisted
                ? "Đã xóa khỏi danh sách yêu thích"
                : "Đã thêm vào danh sách yêu thích"
        );
    }, [dispatch, gallery, isWishlisted, product, showToast]);

    const defaultAddress =
        user?.deliveryInfo?.find((a) => a.isDefault) || user?.deliveryInfo?.[0];

    const imageHeroSize = Math.min(width - 32, 420);

    return (
        <SafeAreaView style={styles.root} edges={["top"]}>
            <DisplayMessage message={message} visible={displayMessage} />
            <HeadersComponent
                pageTitle="Chi tiết sản phẩm"
                gotoCartScreen={() =>
                    navigation.navigate("TabsStack", { screen: "Cart" })
                }
                cartLength={cart.length}
                gotoPrevious={navigation.goBack}
                showSearch={false}
            />

            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.galleryCard}>
                    {discountPercent > 0 ? (
                        <View style={styles.discountBadge}>
                            <Text style={styles.discountBadgeText}>
                                -{discountPercent}% OFF
                            </Text>
                        </View>
                    ) : null}

                    <Pressable
                        onPress={handleToggleWishlist}
                        style={styles.wishlistFab}
                        accessibilityLabel="Yêu thích"
                    >
                        <Ionicons
                            name={isWishlisted ? "heart" : "heart-outline"}
                            size={22}
                            color={isWishlisted ? "#EF4444" : "#475569"}
                        />
                    </Pressable>

                    <Image
                        style={{
                            width: imageHeroSize,
                            height: imageHeroSize * 0.78,
                            borderRadius: 14,
                        }}
                        resizeMode="contain"
                        source={{ uri: gallery[selectedImgIndex] || gallery[0] }}
                    />

                    {gallery.length > 1 ? (
                        <View style={styles.thumbRow}>
                            {gallery.map((imgUri, idx) => (
                                <Pressable
                                    key={idx}
                                    onPress={() => setSelectedImgIndex(idx)}
                                    style={[
                                        styles.thumbWrap,
                                        selectedImgIndex === idx &&
                                            styles.thumbWrapActive,
                                    ]}
                                >
                                    <Image
                                        source={{ uri: imgUri }}
                                        style={styles.thumbImg}
                                    />
                                </Pressable>
                            ))}
                        </View>
                    ) : null}
                </View>

                <View style={styles.infoCard}>
                    <View style={styles.statusRow}>
                        <View
                            style={[
                                styles.stockBadge,
                                !isAvailable && styles.stockBadgeOut,
                            ]}
                        >
                            <Text
                                style={[
                                    styles.stockBadgeText,
                                    !isAvailable && styles.stockBadgeTextOut,
                                ]}
                            >
                                {isAvailable
                                    ? `Còn hàng (${availableStock})`
                                    : "Hết hàng"}
                            </Text>
                        </View>
                        {cartItem ? (
                            <Text style={styles.inCartTag}>
                                Đã có {cartItem.quantity} trong giỏ
                            </Text>
                        ) : null}
                    </View>

                    <Text style={styles.productTitle}>{name}</Text>

                    <View style={styles.priceBlock}>
                        <Text style={styles.currentPrice}>
                            {formatCurrency(price)}
                        </Text>
                        {oldPrice && oldPrice > price ? (
                            <Text style={styles.oldPrice}>
                                {formatCurrency(oldPrice)}
                            </Text>
                        ) : null}
                    </View>

                    {(color || size) ? (
                        <View style={styles.specChipsRow}>
                            {color ? (
                                <View style={styles.specChip}>
                                    <Ionicons
                                        name="color-palette-outline"
                                        size={15}
                                        color="#475569"
                                    />
                                    <Text style={styles.specChipText}>
                                        Màu: {color}
                                    </Text>
                                </View>
                            ) : null}
                            {size ? (
                                <View style={styles.specChip}>
                                    <Ionicons
                                        name="resize-outline"
                                        size={15}
                                        color="#475569"
                                    />
                                    <Text style={styles.specChipText}>
                                        Quy cách: {size}
                                    </Text>
                                </View>
                            ) : null}
                        </View>
                    ) : null}

                    {description ? (
                        <View style={styles.descSection}>
                            <Text style={styles.descHeading}>Mô tả sản phẩm</Text>
                            <Text style={styles.descBody}>{description}</Text>
                        </View>
                    ) : null}

                    {isAvailable ? (
                        <View style={styles.qtyRow}>
                            <Text style={styles.qtyLabel}>Số lượng chọn:</Text>
                            <View style={styles.qtyControls}>
                                <Pressable
                                    onPress={() =>
                                        setSelectedQty((q) => Math.max(1, q - 1))
                                    }
                                    style={styles.qtyBtn}
                                >
                                    <Ionicons
                                        name="remove"
                                        size={18}
                                        color="#0F172A"
                                    />
                                </Pressable>
                                <Text style={styles.qtyValue}>
                                    {selectedQty}
                                </Text>
                                <Pressable
                                    onPress={() =>
                                        setSelectedQty((q) =>
                                            Math.min(availableStock, q + 1)
                                        )
                                    }
                                    style={styles.qtyBtn}
                                >
                                    <Ionicons
                                        name="add"
                                        size={18}
                                        color="#0F172A"
                                    />
                                </Pressable>
                            </View>
                        </View>
                    ) : null}

                    <View style={styles.actionRow}>
                        <Pressable
                            style={[
                                styles.secondaryBtn,
                                !isAvailable && styles.disabledBtn,
                            ]}
                            onPress={handleAddToCart}
                            disabled={!isAvailable}
                        >
                            <Ionicons
                                name="cart-outline"
                                size={20}
                                color={isAvailable ? "#2563EB" : "#94A3B8"}
                            />
                            <Text
                                style={[
                                    styles.secondaryBtnText,
                                    !isAvailable && { color: "#94A3B8" },
                                ]}
                            >
                                Thêm vào giỏ
                            </Text>
                        </Pressable>

                        <Pressable
                            style={[
                                styles.primaryBtn,
                                !isAvailable && styles.disabledPrimaryBtn,
                            ]}
                            onPress={handleBuyNow}
                            disabled={!isAvailable}
                        >
                            <Text style={styles.primaryBtnText}>
                                {isAvailable ? "Mua ngay" : "Tạm hết hàng"}
                            </Text>
                        </Pressable>
                    </View>

                    <View style={styles.deliveryCard}>
                        <Ionicons
                            name="location-outline"
                            size={20}
                            color="#2563EB"
                        />
                        <View style={{ flex: 1, marginLeft: 10 }}>
                            <Text style={styles.deliveryTitle}>
                                Miễn phí giao hàng tiêu chuẩn
                            </Text>
                            <Text style={styles.deliverySub}>
                                Giao tới:{" "}
                                {defaultAddress
                                    ? `${defaultAddress.address}, ${defaultAddress.city}`
                                    : "Campus Thành Thái, 7/1 Thành Thái, Q.10, TP.HCM"}
                            </Text>
                        </View>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    root: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },
    scrollContent: {
        padding: 16,
        paddingBottom: 32,
    },
    galleryCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        padding: 16,
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#E2E8F0",
        position: "relative",
    },
    discountBadge: {
        position: "absolute",
        top: 14,
        left: 14,
        backgroundColor: "#EF4444",
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 8,
        zIndex: 2,
    },
    discountBadgeText: {
        color: "#FFFFFF",
        fontWeight: "700",
        fontSize: 12,
    },
    wishlistFab: {
        position: "absolute",
        top: 14,
        right: 14,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: "#F8FAFC",
        borderWidth: 1,
        borderColor: "#E2E8F0",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 2,
    },
    thumbRow: {
        flexDirection: "row",
        gap: 10,
        marginTop: 14,
    },
    thumbWrap: {
        width: 56,
        height: 56,
        borderRadius: 10,
        borderWidth: 1.5,
        borderColor: "#E2E8F0",
        padding: 3,
        backgroundColor: "#F8FAFC",
    },
    thumbWrapActive: {
        borderColor: "#2563EB",
    },
    thumbImg: {
        width: "100%",
        height: "100%",
        borderRadius: 7,
    },
    infoCard: {
        marginTop: 16,
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        padding: 18,
        borderWidth: 1,
        borderColor: "#E2E8F0",
    },
    statusRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 10,
    },
    stockBadge: {
        backgroundColor: "#DCFCE7",
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 999,
    },
    stockBadgeOut: {
        backgroundColor: "#FEE2E2",
    },
    stockBadgeText: {
        color: "#15803D",
        fontSize: 12,
        fontWeight: "700",
    },
    stockBadgeTextOut: {
        color: "#DC2626",
    },
    inCartTag: {
        fontSize: 12,
        fontWeight: "600",
        color: "#2563EB",
    },
    productTitle: {
        fontSize: 22,
        fontWeight: "800",
        color: "#0F172A",
        lineHeight: 29,
    },
    priceBlock: {
        flexDirection: "row",
        alignItems: "baseline",
        gap: 10,
        marginTop: 10,
    },
    currentPrice: {
        fontSize: 24,
        fontWeight: "800",
        color: "#2563EB",
    },
    oldPrice: {
        fontSize: 15,
        color: "#94A3B8",
        textDecorationLine: "line-through",
    },
    specChipsRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 10,
        marginTop: 14,
    },
    specChip: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        backgroundColor: "#F1F5F9",
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 10,
    },
    specChipText: {
        fontSize: 13,
        fontWeight: "600",
        color: "#334155",
    },
    descSection: {
        marginTop: 18,
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: "#F1F5F9",
    },
    descHeading: {
        fontSize: 15,
        fontWeight: "700",
        color: "#0F172A",
        marginBottom: 6,
    },
    descBody: {
        fontSize: 14,
        lineHeight: 22,
        color: "#475569",
    },
    qtyRow: {
        marginTop: 18,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    qtyLabel: {
        fontSize: 14,
        fontWeight: "700",
        color: "#0F172A",
    },
    qtyControls: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#CBD5E1",
        borderRadius: 10,
        overflow: "hidden",
    },
    qtyBtn: {
        paddingHorizontal: 12,
        paddingVertical: 8,
        backgroundColor: "#F8FAFC",
    },
    qtyValue: {
        paddingHorizontal: 16,
        fontSize: 15,
        fontWeight: "700",
        color: "#0F172A",
    },
    actionRow: {
        flexDirection: "row",
        gap: 12,
        marginTop: 20,
    },
    secondaryBtn: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        paddingVertical: 14,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: "#2563EB",
        backgroundColor: "#EFF6FF",
    },
    secondaryBtnText: {
        fontSize: 15,
        fontWeight: "700",
        color: "#2563EB",
    },
    disabledBtn: {
        borderColor: "#CBD5E1",
        backgroundColor: "#F1F5F9",
    },
    primaryBtn: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 14,
        borderRadius: 12,
        backgroundColor: "#2563EB",
    },
    disabledPrimaryBtn: {
        backgroundColor: "#94A3B8",
    },
    primaryBtnText: {
        fontSize: 15,
        fontWeight: "700",
        color: "#FFFFFF",
    },
    deliveryCard: {
        marginTop: 18,
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F8FAFC",
        padding: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#E2E8F0",
    },
    deliveryTitle: {
        fontSize: 13,
        fontWeight: "700",
        color: "#0F172A",
    },
    deliverySub: {
        fontSize: 12,
        color: "#64748B",
        marginTop: 2,
    },
});

export default ProductDetails;
