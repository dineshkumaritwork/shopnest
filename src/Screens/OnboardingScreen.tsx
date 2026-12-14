import React, { useState, useCallback, useRef } from "react";
import { View, SafeAreaView, Pressable, Text, StyleSheet, ViewToken } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Animated, {
    useAnimatedScrollHandler,
    useSharedValue,
    useAnimatedRef,
} from "react-native-reanimated";
import { ONBOARDING_SEEN_KEY, RootStackScreenProps } from "../Navigation/RootNavigator";
import { OnBoardingPrograms } from "../TypesCheck/OnboardingTypesCheck";
import { OnBoardingData } from "../Data/ShopNestData";

import OnBoardingItems from "../Components/OnboardingComponents/OnboardingItems";
import OnBoardingPagination from "../Components/OnboardingComponents/OnBoardingPagination";
import OnboardingButton from "../Components/OnboardingComponents/OnboardingButton";

const OnBoardingScreen = ({
    navigation,
}: RootStackScreenProps<"OnBoardingScreen">) => {
    const [onBoardingItems] = useState<OnBoardingPrograms[]>(OnBoardingData);

    const flatListRef = useAnimatedRef<Animated.FlatList<OnBoardingPrograms>>();
    const x = useSharedValue(0);
    const flatListIndex = useSharedValue(0);
    const viewabilityConfig = useRef({ viewAreaCoveragePercentThreshold: 50 });

    const onScrollHandler = useAnimatedScrollHandler({
        onScroll: (event) => {
            x.value = event.contentOffset.x;
        },
    });

    const onViewableItemsChanged = useCallback(
        ({ viewableItems }: { viewableItems: ViewToken[] }) => {
            if (viewableItems.length > 0 && viewableItems[0].index !== null) {
                flatListIndex.value = viewableItems[0].index;
            }
        },
        [flatListIndex]
    );

    const handleSkip = async () => {
        await AsyncStorage.setItem(ONBOARDING_SEEN_KEY, "true");
        navigation.replace("TabsStack", { screen: "Home" });
    };

    return (
        <SafeAreaView style={styles.root}>
            <View style={styles.topBar}>
                <Pressable onPress={handleSkip} style={styles.skipBtn}>
                    <Text style={styles.skipText}>Bỏ qua</Text>
                </Pressable>
            </View>

            <Animated.FlatList
                ref={flatListRef}
                onScroll={onScrollHandler}
                data={onBoardingItems}
                renderItem={({ item, index }) => (
                    <OnBoardingItems item={item} index={index} x={x} />
                )}
                keyExtractor={(item) => item._id}
                scrollEventThrottle={16}
                horizontal
                showsHorizontalScrollIndicator={false}
                pagingEnabled
                onViewableItemsChanged={onViewableItemsChanged}
                viewabilityConfig={viewabilityConfig.current}
            />

            <View style={styles.bottomCard}>
                <OnBoardingPagination data={onBoardingItems} x={x} />
                <OnboardingButton
                    x={x}
                    itemLength={onBoardingItems.length}
                    flatListRef={flatListRef}
                    flatListIndex={flatListIndex}
                />
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    root: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },
    topBar: {
        position: "absolute",
        top: 44,
        right: 20,
        zIndex: 20,
    },
    skipBtn: {
        paddingHorizontal: 14,
        paddingVertical: 7,
        borderRadius: 999,
        backgroundColor: "rgba(255,255,255,0.85)",
    },
    skipText: {
        fontSize: 14,
        fontWeight: "600",
        color: "#334155",
    },
    bottomCard: {
        position: "absolute",
        bottom: 26,
        left: 20,
        right: 20,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 20,
        paddingVertical: 14,
        borderRadius: 18,
        backgroundColor: "rgba(255, 255, 255, 0.94)",
        shadowColor: "#0F172A",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.12,
        shadowRadius: 12,
        elevation: 4,
    },
});

export default OnBoardingScreen;
