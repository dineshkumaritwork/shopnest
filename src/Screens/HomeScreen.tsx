import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    RefreshControl,
    ActivityIndicator,
    Pressable,
    useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import { Ionicons } from "@expo/vector-icons";

import { TabsStackScreenProps } from "../Navigation/TabsNavigation";
import ImageSlider, { BannerSlide } from "../Components/HomeScreenComponents/ImageSlider";
import { CategoryCard } from "../Components/HomeScreenComponents/CategoryCard";
import { ProductCard } from "../Components/HomeScreenComponents/ProductCard";
import DisplayMessage from "../Components/ProductDetails/DisplayMessage";
import { HeadersComponent } from "../Components/HeaderComponents/HeaderComponent";

import {
    fetchCategories,
    fetchProductsByCatID,
    fetchTrendingProducts,
} from "../MiddeleWares/HomeMiddeWare";
import { CategoryItemParams, ProductListParams } from "../TypesCheck/HomeProps";
import { RootState } from "../Store";
import { addToCart } from "../redux/CartReducer";
import { toggleWishlist } from "../redux/WishlistReducer";
import { API_BASE_URL } from "../config/api";

type SortKey = "newest" | "price_asc" | "price_desc" | "popular";

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
    { key: "newest", label: "Mới nhất" },
    { key: "popular", label: "Phổ biến" },
    { key: "price_asc", label: "Giá thấp → cao" },
    { key: "price_desc", label: "Giá cao → thấp" },
];

const HomeScreen = ({ navigation }: TabsStackScreenProps<"Home">) => {
    const dispatch = useDispatch();
    const { width: screenWidth } = useWindowDimensions();
    const cart = useSelector((state: RootState) => state.cart.cart);
    const wishlistItems = useSelector((state: RootState) => state.wishlist.items);

    const [message, setMessage] = useState("");
    const [displayMessage, setDisplayMessage] = useState(false);

    const [categories, setCategories] = useState<CategoryItemParams[]>([]);
    const [categoryProducts, setCategoryProducts] = useState<ProductListParams[]>([]);
    const [featuredProducts, setFeaturedProducts] = useState<ProductListParams[]>([]);
    const [activeCat, setActiveCat] = useState<string>("ALL");
    const [sortBy, setSortBy] = useState<SortKey>("newest");
    const [loading, setLoading] = useState<boolean>(true);
    const [refreshing, setRefreshing] = useState<boolean>(false);

    const showToast = useCallback((msg: string) => {
        setMessage(msg);
        setDisplayMessage(true);
        setTimeout(() => setDisplayMessage(false), 2400);
    }, []);

    const loadStorefront = useCallback(async (selectedCategory: string) => {
        await Promise.all([
            fetchCategories({ setGetCategory: setCategories }),
            fetchTrendingProducts({ setTrendingProducts: setFeaturedProducts }),
            fetchProductsByCatID({
                setGetProductsByCatID: setCategoryProducts,
                catID: selectedCategory,
            }),
        ]);
    }, []);

    useEffect(() => {
        fetchProductsByCatID({
            setGetProductsByCatID: setCategoryProducts,
            catID: activeCat,
        });
    }, [activeCat]);

    useFocusEffect(
        useCallback(() => {
            let mounted = true;
            setLoading((prev) => (categories.length === 0 ? true : prev));
            loadStorefront(activeCat).finally(() => {
                if (mounted) setLoading(false);
            });
            return () => {
                mounted = false;
            };
        }, [activeCat, categories.length, loadStorefront])
    );

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await loadStorefront(activeCat);
        setRefreshing(false);
    }, [activeCat, loadStorefront]);

    const heroBanners: BannerSlide[] = useMemo(
        () => [
            {
                image: `${API_BASE_URL}/assets/CBR600RR-1740807097218.jpg`,
                badge: "FLAGSHIP 2026",
                title: "Supersport & Heritage Collection",
                subtitle: "Ưu đãi đến 12% kèm bảo hành chính hãng toàn quốc",
            },
            {
                image: `${API_BASE_URL}/assets/XSR900-1740807050400.jpg`,
                badge: "TRENDING",
                title: "Neo-Retro Performance",
                subtitle: "Thiết kế cổ điển kết hợp công nghệ đường đua hiện đại",
            },
            {
                image: `${API_BASE_URL}/assets/Liquor-1740806533435.png`,
                badge: "ARTISANAL RESERVE",
                title: "Signature Spirits & Mixology",
                subtitle: "Bộ sưu tập pha chế thủ công giao nhanh trong 2 giờ",
            },
        ],
        []
    );

    const categoryChips = useMemo<CategoryItemParams[]>(
        () => [{ _id: "ALL", name: "Tất cả", images: [] }, ...categories],
        [categories]
    );

    const sortedProducts = useMemo(() => {
        const copy = [...categoryProducts];
        if (sortBy === "price_asc") {
            copy.sort((a, b) => a.price - b.price);
        } else if (sortBy === "price_desc") {
            copy.sort((a, b) => b.price - a.price);
        } else if (sortBy === "popular") {
            copy.sort((a, b) => (b.view ?? 0) - (a.view ?? 0));
        }
        return copy;
    }, [categoryProducts, sortBy]);

    const wishlistIdSet = useMemo(
        () => new Set(wishlistItems.map((item) => item._id)),
        [wishlistItems]
    );

    const columns = screenWidth >= 960 ? 4 : screenWidth >= 640 ? 3 : 2;
    const gridCardWidth = Math.floor((screenWidth - 32 - (columns - 1) * 12) / columns);

    const handleQuickAdd = (product: ProductListParams) => {
        if (product.inStock === false || product.quantity <= 0) {
            showToast("Sản phẩm hiện đã hết hàng.");
            return;
        }
        dispatch(addToCart(product));
        showToast(`Đã thêm "${product.name}" vào giỏ hàng!`);
    };

    const handleToggleWish = (product: ProductListParams) => {
        const already = wishlistIdSet.has(product._id);
        dispatch(toggleWishlist(product));
        showToast(
            already
                ? `Đã bỏ "${product.name}" khỏi yêu thích`
                : `Đã lưu "${product.name}" vào yêu thích`
        );
    };

    const gotoCartScreen = () => {
        navigation.navigate("Cart");
    };

    const activeCategoryLabel =
        activeCat === "ALL"
            ? "Tất cả sản phẩm"
            : categories.find((c) => c._id === activeCat)?.name || "Sản phẩm theo danh mục";

    return (
        <SafeAreaView style={styles.safeArea} edges={["top"]}>
            <DisplayMessage message={message} visible={displayMessage} />

            <HeadersComponent
                pageTitle="Store"
                cartLength={cart.length}
                gotoCartScreen={gotoCartScreen}
            />

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor="#2563EB"
                    />
                }
            >
                <ImageSlider images={heroBanners} />

                {/* Categories */}
                <View style={styles.sectionBlock}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Danh mục</Text>
                        <Text style={styles.sectionMeta}>
                            {categories.length} nhóm hàng
                        </Text>
                    </View>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.horizontalList}
                    >
                        {categoryChips.map((item) => (
                            <CategoryCard
                                key={item._id}
                                item={item}
                                catProps={{
                                    activeCat,
                                    onPress: () => setActiveCat(item._id),
                                }}
                            />
                        ))}
                    </ScrollView>
                </View>

                {/* Featured / Trending */}
                {featuredProducts.length > 0 ? (
                    <View style={styles.sectionBlock}>
                        <View style={styles.sectionHeader}>
                            <View style={styles.titleRow}>
                                <Ionicons
                                    name="flame"
                                    size={18}
                                    color="#F97316"
                                />
                                <Text style={styles.sectionTitle}>
                                    Sản phẩm nổi bật
                                </Text>
                            </View>
                            <Text style={styles.sectionMeta}>Bán chạy</Text>
                        </View>
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.horizontalList}
                        >
                            {featuredProducts.map((item) => (
                                <View key={item._id} style={{ marginRight: 12 }}>
                                    <ProductCard
                                        item={item}
                                        pStyleProps={{ width: 186, height: 136 }}
                                        productProps={{
                                            onPress: () =>
                                                navigation.navigate(
                                                    "productDetails",
                                                    item
                                                ),
                                            onAddToCart: () => handleQuickAdd(item),
                                            onToggleWishlist: () =>
                                                handleToggleWish(item),
                                            isWishlisted: wishlistIdSet.has(
                                                item._id
                                            ),
                                        }}
                                    />
                                </View>
                            ))}
                        </ScrollView>
                    </View>
                ) : null}

                {/* Selected Category Products Grid */}
                <View style={styles.sectionBlock}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>
                            {activeCategoryLabel}
                        </Text>
                        <Text style={styles.sectionMeta}>
                            {sortedProducts.length} sản phẩm
                        </Text>
                    </View>

                    {/* Sort Bar */}
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.sortRow}
                    >
                        {SORT_OPTIONS.map((opt) => {
                            const selected = sortBy === opt.key;
                            return (
                                <Pressable
                                    key={opt.key}
                                    onPress={() => setSortBy(opt.key)}
                                    style={[
                                        styles.sortPill,
                                        selected && styles.sortPillActive,
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.sortPillText,
                                            selected && styles.sortPillTextActive,
                                        ]}
                                    >
                                        {opt.label}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </ScrollView>

                    {loading ? (
                        <View style={styles.centerBox}>
                            <ActivityIndicator size="large" color="#2563EB" />
                            <Text style={styles.helperText}>
                                Đang tải danh sách sản phẩm...
                            </Text>
                        </View>
                    ) : sortedProducts.length > 0 ? (
                        <View style={styles.gridContainer}>
                            {sortedProducts.map((item) => (
                                <ProductCard
                                    key={item._id}
                                    item={item}
                                    pStyleProps={{
                                        width: gridCardWidth,
                                        height: 142,
                                        marginBottom: 12,
                                    }}
                                    productProps={{
                                        onPress: () =>
                                            navigation.navigate(
                                                "productDetails",
                                                item
                                            ),
                                        onAddToCart: () => handleQuickAdd(item),
                                        onToggleWishlist: () =>
                                            handleToggleWish(item),
                                        isWishlisted: wishlistIdSet.has(item._id),
                                    }}
                                />
                            ))}
                        </View>
                    ) : (
                        <View style={styles.emptyCard}>
                            <Ionicons
                                name="cube-outline"
                                size={38}
                                color="#94A3B8"
                            />
                            <Text style={styles.emptyTitle}>
                                Chưa có sản phẩm trong mục này
                            </Text>
                            <Pressable
                                onPress={onRefresh}
                                style={styles.retryBtn}
                            >
                                <Text style={styles.retryBtnText}>
                                    Tải lại dữ liệu
                                </Text>
                            </Pressable>
                        </View>
                    )}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },
    scrollContent: {
        paddingBottom: 28,
    },
    sectionBlock: {
        marginTop: 20,
    },
    sectionHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 16,
        marginBottom: 12,
    },
    titleRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "800",
        color: "#0F172A",
    },
    sectionMeta: {
        fontSize: 13,
        color: "#64748B",
        fontWeight: "600",
    },
    horizontalList: {
        paddingHorizontal: 16,
    },
    sortRow: {
        paddingHorizontal: 16,
        marginBottom: 14,
        gap: 8,
    },
    sortPill: {
        paddingHorizontal: 13,
        paddingVertical: 7,
        borderRadius: 999,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E2E8F0",
        marginRight: 8,
    },
    sortPillActive: {
        backgroundColor: "#0F172A",
        borderColor: "#0F172A",
    },
    sortPillText: {
        fontSize: 12,
        fontWeight: "600",
        color: "#475569",
    },
    sortPillTextActive: {
        color: "#FFFFFF",
    },
    gridContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        paddingHorizontal: 16,
        gap: 12,
    },
    centerBox: {
        paddingVertical: 36,
        alignItems: "center",
    },
    helperText: {
        marginTop: 10,
        fontSize: 14,
        color: "#64748B",
    },
    emptyCard: {
        marginHorizontal: 16,
        padding: 28,
        borderRadius: 16,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E2E8F0",
        alignItems: "center",
    },
    emptyTitle: {
        marginTop: 10,
        fontSize: 15,
        fontWeight: "600",
        color: "#475569",
    },
    retryBtn: {
        marginTop: 14,
        backgroundColor: "#2563EB",
        paddingHorizontal: 18,
        paddingVertical: 10,
        borderRadius: 10,
    },
    retryBtnText: {
        color: "#FFFFFF",
        fontWeight: "700",
        fontSize: 13,
    },
});

export default HomeScreen;
