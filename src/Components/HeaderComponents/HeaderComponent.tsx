import React, { useState, useRef } from "react";
import {
    View,
    Text,
    StyleSheet,
    Pressable,
    TextInput,
    FlatList,
    ActivityIndicator,
    Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import axios from "axios";
import { GoBack } from "./GoBackButton";
import { API_BASE_URL, normalizeImageList } from "../../config/api";
import { formatCurrency } from "../../utils/format";
import { ProductListParams } from "../../TypesCheck/productCartTypes";
import { RootStackParams } from "../../Navigation/RootNavigator";

interface IHeaderParams {
    pageTitle?: string;
    gotoPrevious?: () => void;
    cartLength?: number;
    gotoCartScreen?: () => void;
    showSearch?: boolean;
}

export const HeadersComponent = ({
    pageTitle,
    gotoPrevious,
    cartLength = 0,
    gotoCartScreen,
    showSearch = true,
}: IHeaderParams) => {
    const navigation =
        useNavigation<NativeStackNavigationProp<RootStackParams>>();

    const [searchText, setSearchText] = useState("");
    const [searchResults, setSearchResults] = useState<ProductListParams[]>([]);
    const [hasSearched, setHasSearched] = useState(false);
    const [loading, setLoading] = useState(false);
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const executeSearch = async (query: string) => {
        const trimmed = query.trim();
        if (!trimmed) {
            setSearchResults([]);
            setHasSearched(false);
            setLoading(false);
            return;
        }

        setLoading(true);
        try {
            const response = await axios.get<ProductListParams[]>(
                `${API_BASE_URL}/product/searchProductsByName`,
                { params: { name: trimmed } }
            );
            const normalized = Array.isArray(response.data)
                ? response.data.map((item) => ({
                      ...item,
                      images: normalizeImageList(item.images),
                  }))
                : [];
            setSearchResults(normalized);
            setHasSearched(true);
        } catch {
            setSearchResults([]);
            setHasSearched(true);
        } finally {
            setLoading(false);
        }
    };

    const handleSearchInput = (text: string) => {
        setSearchText(text);
        if (debounceRef.current) {
            clearTimeout(debounceRef.current);
        }
        if (!text.trim()) {
            setSearchResults([]);
            setHasSearched(false);
            setLoading(false);
            return;
        }
        debounceRef.current = setTimeout(() => {
            executeSearch(text);
        }, 250);
    };

    const clearSearch = () => {
        setSearchText("");
        setSearchResults([]);
        setHasSearched(false);
    };

    const handleSelectResult = (item: ProductListParams) => {
        clearSearch();
        navigation.navigate("productDetails", item);
    };

    return (
        <View style={styles.wrapper}>
            <View style={styles.container}>
                {gotoPrevious ? <GoBack onPress={gotoPrevious} /> : null}

                {pageTitle ? (
                    <Text
                        numberOfLines={1}
                        style={[
                            styles.pageTitle,
                            !showSearch && { flex: 1 },
                        ]}
                    >
                        {pageTitle}
                    </Text>
                ) : null}

                {showSearch ? (
                    <View style={styles.searchContainer}>
                        <Ionicons
                            name="search-outline"
                            size={18}
                            color="#64748B"
                            style={styles.searchIcon}
                        />
                        <TextInput
                            value={searchText}
                            onChangeText={handleSearchInput}
                            placeholder="Tìm sản phẩm..."
                            placeholderTextColor="#94A3B8"
                            style={styles.searchInput}
                            returnKeyType="search"
                            onSubmitEditing={() => executeSearch(searchText)}
                        />
                        {searchText.length > 0 ? (
                            <Pressable onPress={clearSearch} hitSlop={8}>
                                <Ionicons
                                    name="close-circle"
                                    size={18}
                                    color="#94A3B8"
                                />
                            </Pressable>
                        ) : null}
                    </View>
                ) : (
                    <View style={{ flex: 1 }} />
                )}

                {gotoCartScreen ? (
                    <Pressable
                        onPress={gotoCartScreen}
                        style={styles.cartButton}
                        accessibilityLabel="Giỏ hàng"
                    >
                        <Ionicons name="cart-outline" size={24} color="#FFFFFF" />
                        {cartLength > 0 ? (
                            <View style={styles.cartBadge}>
                                <Text style={styles.cartBadgeText}>
                                    {cartLength}
                                </Text>
                            </View>
                        ) : null}
                    </Pressable>
                ) : null}
            </View>

            {showSearch && (loading || hasSearched) && searchText.trim().length > 0 ? (
                <View style={styles.dropdown}>
                    {loading ? (
                        <View style={styles.statusRow}>
                            <ActivityIndicator size="small" color="#2563EB" />
                            <Text style={styles.statusText}>Đang tìm kiếm...</Text>
                        </View>
                    ) : searchResults.length > 0 ? (
                        <FlatList
                            data={searchResults.slice(0, 6)}
                            keyExtractor={(item) => item._id}
                            keyboardShouldPersistTaps="handled"
                            renderItem={({ item }) => (
                                <Pressable
                                    style={styles.resultRow}
                                    onPress={() => handleSelectResult(item)}
                                >
                                    <Image
                                        source={{ uri: item.images[0] }}
                                        style={styles.resultThumb}
                                    />
                                    <View style={styles.resultInfo}>
                                        <Text
                                            numberOfLines={1}
                                            style={styles.resultName}
                                        >
                                            {item.name}
                                        </Text>
                                        <Text style={styles.resultPrice}>
                                            {formatCurrency(item.price)}
                                        </Text>
                                    </View>
                                    <Ionicons
                                        name="chevron-forward"
                                        size={16}
                                        color="#94A3B8"
                                    />
                                </Pressable>
                            )}
                        />
                    ) : (
                        <View style={styles.statusRow}>
                            <Text style={styles.emptyText}>
                                Không tìm thấy sản phẩm nào cho "{searchText.trim()}"
                            </Text>
                        </View>
                    )}
                </View>
            ) : null}
        </View>
    );
};

const styles = StyleSheet.create({
    wrapper: {
        zIndex: 100,
        position: "relative",
        backgroundColor: "#0F172A",
    },
    container: {
        backgroundColor: "#0F172A",
        paddingHorizontal: 14,
        paddingVertical: 12,
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
    },
    pageTitle: {
        color: "#FFFFFF",
        fontSize: 18,
        fontWeight: "700",
    },
    searchContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F8FAFC",
        borderRadius: 12,
        flex: 1,
        paddingHorizontal: 10,
        height: 40,
    },
    searchIcon: {
        marginRight: 6,
    },
    searchInput: {
        flex: 1,
        fontSize: 14,
        color: "#0F172A",
        paddingVertical: 0,
    },
    cartButton: {
        position: "relative",
        padding: 6,
        borderRadius: 10,
        backgroundColor: "rgba(255,255,255,0.1)",
    },
    cartBadge: {
        position: "absolute",
        top: -4,
        right: -4,
        backgroundColor: "#EF4444",
        borderRadius: 10,
        minWidth: 19,
        height: 19,
        paddingHorizontal: 4,
        justifyContent: "center",
        alignItems: "center",
    },
    cartBadgeText: {
        color: "#FFFFFF",
        fontSize: 11,
        fontWeight: "700",
    },
    dropdown: {
        position: "absolute",
        top: 62,
        left: 12,
        right: 12,
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        paddingVertical: 6,
        shadowColor: "#000",
        shadowOpacity: 0.16,
        shadowOffset: { width: 0, height: 6 },
        shadowRadius: 12,
        elevation: 8,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        zIndex: 200,
    },
    resultRow: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 12,
        paddingVertical: 9,
        borderBottomWidth: 1,
        borderBottomColor: "#F1F5F9",
    },
    resultThumb: {
        width: 40,
        height: 40,
        borderRadius: 8,
        backgroundColor: "#F8FAFC",
        marginRight: 10,
    },
    resultInfo: {
        flex: 1,
    },
    resultName: {
        fontSize: 14,
        fontWeight: "600",
        color: "#0F172A",
    },
    resultPrice: {
        fontSize: 13,
        fontWeight: "700",
        color: "#2563EB",
        marginTop: 2,
    },
    statusRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 14,
        paddingHorizontal: 12,
    },
    statusText: {
        marginLeft: 8,
        fontSize: 13,
        color: "#475569",
    },
    emptyText: {
        fontSize: 13,
        color: "#64748B",
        textAlign: "center",
    },
});
