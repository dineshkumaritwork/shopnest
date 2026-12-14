import React from "react";
import {
    View,
    Text,
    Pressable,
    Image,
    StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { IProductProps } from "../../TypesCheck/ProductTypes";
import { normalizeImageUrl } from "../../config/api";
import { calculateDiscountPercent, formatCurrency } from "../../utils/format";

export const ProductCard = ({ item, productProps, pStyleProps }: IProductProps) => {
    const discount = calculateDiscountPercent(item.price, item.oldPrice);
    const outOfStock = item.inStock === false || item.quantity <= 0;

    return (
        <Pressable
            onPress={productProps?.onPress}
            style={[
                styles.cardContainer,
                pStyleProps?.width ? { width: pStyleProps.width } : undefined,
                pStyleProps?.marginHorizontal !== undefined
                    ? { marginHorizontal: pStyleProps.marginHorizontal }
                    : undefined,
                pStyleProps?.marginBottom !== undefined
                    ? { marginBottom: pStyleProps.marginBottom }
                    : undefined,
            ]}
        >
            <View
                style={[
                    styles.imageBox,
                    pStyleProps?.height ? { height: pStyleProps.height } : undefined,
                ]}
            >
                <Image
                    source={{ uri: normalizeImageUrl(item?.images?.[0]) }}
                    style={styles.productImage}
                    resizeMode={pStyleProps?.resizeMode || "cover"}
                />

                {discount > 0 ? (
                    <View style={styles.discountBadge}>
                        <Text style={styles.discountText}>-{discount}%</Text>
                    </View>
                ) : null}

                {productProps?.onToggleWishlist ? (
                    <Pressable
                        onPress={(e) => {
                            e.stopPropagation?.();
                            productProps.onToggleWishlist?.();
                        }}
                        style={styles.wishlistBtn}
                        hitSlop={8}
                    >
                        <Ionicons
                            name={
                                productProps.isWishlisted
                                    ? "heart"
                                    : "heart-outline"
                            }
                            size={18}
                            color={
                                productProps.isWishlisted
                                    ? "#EF4444"
                                    : "#475569"
                            }
                        />
                    </Pressable>
                ) : null}
            </View>

            <View style={styles.body}>
                <Text numberOfLines={2} style={styles.productName}>
                    {item?.name}
                </Text>

                <View style={styles.priceRow}>
                    <Text style={styles.priceText}>
                        {formatCurrency(item.price)}
                    </Text>
                    {item.oldPrice && item.oldPrice > item.price ? (
                        <Text style={styles.oldPriceText}>
                            {formatCurrency(item.oldPrice)}
                        </Text>
                    ) : null}
                </View>

                <View style={styles.footerRow}>
                    <Text
                        style={[
                            styles.stockLabel,
                            outOfStock && styles.outOfStockLabel,
                        ]}
                    >
                        {outOfStock
                            ? "Hết hàng"
                            : `Còn ${item.quantity} sp`}
                    </Text>

                    {productProps?.onAddToCart ? (
                        <Pressable
                            disabled={outOfStock}
                            onPress={(e) => {
                                e.stopPropagation?.();
                                productProps.onAddToCart?.();
                            }}
                            style={[
                                styles.addCartBtn,
                                outOfStock && styles.addCartBtnDisabled,
                            ]}
                        >
                            <Ionicons name="add" size={16} color="#FFFFFF" />
                        </Pressable>
                    ) : null}
                </View>
            </View>
        </Pressable>
    );
};

const styles = StyleSheet.create({
    cardContainer: {
        width: 176,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        borderRadius: 16,
        backgroundColor: "#FFFFFF",
        overflow: "hidden",
        shadowColor: "#0F172A",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 6,
        elevation: 2,
    },
    imageBox: {
        height: 140,
        backgroundColor: "#F8FAFC",
        position: "relative",
        alignItems: "center",
        justifyContent: "center",
    },
    productImage: {
        width: "100%",
        height: "100%",
    },
    discountBadge: {
        position: "absolute",
        top: 8,
        left: 8,
        backgroundColor: "#EF4444",
        paddingHorizontal: 7,
        paddingVertical: 3,
        borderRadius: 6,
    },
    discountText: {
        color: "#FFFFFF",
        fontSize: 11,
        fontWeight: "700",
    },
    wishlistBtn: {
        position: "absolute",
        top: 8,
        right: 8,
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: "rgba(255,255,255,0.92)",
        alignItems: "center",
        justifyContent: "center",
    },
    body: {
        padding: 11,
    },
    productName: {
        fontSize: 14,
        fontWeight: "700",
        color: "#0F172A",
        minHeight: 38,
        lineHeight: 19,
    },
    priceRow: {
        flexDirection: "row",
        alignItems: "baseline",
        flexWrap: "wrap",
        gap: 6,
        marginTop: 6,
    },
    priceText: {
        fontSize: 15,
        fontWeight: "800",
        color: "#2563EB",
    },
    oldPriceText: {
        fontSize: 12,
        color: "#94A3B8",
        textDecorationLine: "line-through",
    },
    footerRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginTop: 8,
    },
    stockLabel: {
        fontSize: 12,
        color: "#16A34A",
        fontWeight: "600",
    },
    outOfStockLabel: {
        color: "#DC2626",
    },
    addCartBtn: {
        width: 28,
        height: 28,
        borderRadius: 8,
        backgroundColor: "#2563EB",
        alignItems: "center",
        justifyContent: "center",
    },
    addCartBtnDisabled: {
        backgroundColor: "#CBD5E1",
    },
});

export default ProductCard;
