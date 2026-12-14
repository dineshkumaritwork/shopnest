import {
    View,
    Text,
    Pressable,
    Image,
    StyleSheet,
} from "react-native";
import React from "react";
import { Ionicons } from "@expo/vector-icons";
import { ICatProps } from "../../TypesCheck/CategoryTypes";
import { normalizeImageUrl } from "../../config/api";

export const CategoryCard = ({ item, catProps, catStyleProps }: ICatProps) => {
    const isActive = item._id === catProps.activeCat;
    const isAllChip = item._id === "ALL";
    const imgSize = catStyleProps?.width ?? 52;

    return (
        <Pressable
            onPress={catProps.onPress}
            style={[
                styles.card,
                isActive && styles.cardActive,
            ]}
        >
            <View
                style={[
                    styles.imageWrap,
                    { width: imgSize, height: imgSize, borderRadius: imgSize / 2 },
                    isActive && styles.imageWrapActive,
                ]}
            >
                {isAllChip ? (
                    <Ionicons
                        name="grid"
                        size={22}
                        color={isActive ? "#FFFFFF" : "#2563EB"}
                    />
                ) : (
                    <Image
                        source={{ uri: normalizeImageUrl(item?.images?.[0]) }}
                        style={{
                            width: imgSize - 8,
                            height: imgSize - 8,
                            borderRadius: (imgSize - 8) / 2,
                        }}
                        resizeMode={catStyleProps?.resizeMode || "cover"}
                    />
                )}
            </View>
            <Text
                numberOfLines={2}
                style={[styles.catName, isActive && styles.catNameActive]}
            >
                {item?.name || "Danh mục"}
            </Text>
        </Pressable>
    );
};

const styles = StyleSheet.create({
    card: {
        alignItems: "center",
        width: 92,
        paddingVertical: 10,
        paddingHorizontal: 6,
        marginRight: 10,
        borderRadius: 14,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E2E8F0",
    },
    cardActive: {
        backgroundColor: "#EFF6FF",
        borderColor: "#2563EB",
    },
    imageWrap: {
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#F1F5F9",
        overflow: "hidden",
    },
    imageWrapActive: {
        backgroundColor: "#2563EB",
    },
    catName: {
        fontSize: 12,
        fontWeight: "600",
        color: "#334155",
        marginTop: 7,
        textAlign: "center",
    },
    catNameActive: {
        color: "#1D4ED8",
        fontWeight: "700",
    },
});
