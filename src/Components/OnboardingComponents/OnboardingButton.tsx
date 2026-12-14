import React from "react";
import {
    useWindowDimensions,
    Pressable,
    StyleSheet,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Animated, {
    interpolateColor,
    useAnimatedStyle,
    withSpring,
    withTiming,
    withDelay,
    Easing,
} from "react-native-reanimated";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { OnBoardingButtonParams } from "../../TypesCheck/OnboardingTypesCheck";
import { ONBOARDING_SEEN_KEY, RootStackParams } from "../../Navigation/RootNavigator";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

const OnBoardingButton = ({
    flatListIndex,
    flatListRef,
    itemLength,
    x,
}: OnBoardingButtonParams) => {
    const { width: SCREEN_WIDTH } = useWindowDimensions();
    const navigation =
        useNavigation<NativeStackNavigationProp<RootStackParams>>();

    const buttonAnimation = useAnimatedStyle(() => ({
        width:
            flatListIndex.value === itemLength - 1
                ? withSpring(164)
                : withSpring(60),
        height: 60,
        borderRadius: 30,
    }));

    const arrowAnimation = useAnimatedStyle(() => ({
        opacity:
            flatListIndex.value === itemLength - 1
                ? withTiming(0)
                : withTiming(1),
        transform: [
            {
                translateX:
                    flatListIndex.value === itemLength - 1
                        ? withTiming(80)
                        : withTiming(0),
            },
        ],
    }));

    const textAnimation = useAnimatedStyle(() => ({
        opacity:
            flatListIndex.value === itemLength - 1
                ? withDelay(120, withTiming(1))
                : withTiming(0),
        transform: [
            {
                translateX:
                    flatListIndex.value === itemLength - 1
                        ? withTiming(0)
                        : withTiming(40, { easing: Easing.out(Easing.exp) }),
            },
        ],
    }));

    const colorAnimation = useAnimatedStyle(() => ({
        backgroundColor: interpolateColor(
            x.value,
            [0, SCREEN_WIDTH, 2 * SCREEN_WIDTH],
            ["#2563EB", "#0EA5E9", "#10B981"]
        ),
    }));

    const handlePress = async () => {
        if (flatListIndex.value < itemLength - 1) {
            flatListRef.current?.scrollToIndex({
                index: flatListIndex.value + 1,
                animated: true,
            });
        } else {
            await AsyncStorage.setItem(ONBOARDING_SEEN_KEY, "true");
            navigation.replace("TabsStack", { screen: "Home" });
        }
    };

    return (
        <Pressable onPress={handlePress}>
            <Animated.View
                style={[styles.container, buttonAnimation, colorAnimation]}
            >
                <LinearGradient
                    colors={["#2563EB", "#1D4ED8"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.gradient}
                />
                <Animated.Text style={[styles.textButton, textAnimation]}>
                    Khám phá ngay
                </Animated.Text>
                <Animated.View style={[styles.iconWrapper, arrowAnimation]}>
                    <Ionicons name="arrow-forward" size={26} color="#fff" />
                </Animated.View>
            </Animated.View>
        </Pressable>
    );
};

export default OnBoardingButton;

const styles = StyleSheet.create({
    container: {
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
        shadowColor: "#1D4ED8",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.28,
        shadowRadius: 10,
        elevation: 5,
    },
    gradient: {
        ...StyleSheet.absoluteFillObject,
        borderRadius: 100,
    },
    textButton: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "700",
        position: "absolute",
    },
    iconWrapper: {
        position: "absolute",
    },
});
