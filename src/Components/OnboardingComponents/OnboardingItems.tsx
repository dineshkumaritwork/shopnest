import { View, Text, useWindowDimensions, StyleSheet } from "react-native";
import React from "react";
import Animated, {
    Extrapolation,
    interpolate,
    useAnimatedStyle,
    withSpring,
} from "react-native-reanimated";
import { OnBoardingItemsObj } from "../../TypesCheck/OnboardingTypesCheck";
import LottieView from "lottie-react-native";

const OnBoardingItems = ({ item, index, x }: OnBoardingItemsObj) => {
    const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = useWindowDimensions();
    const lottieSize = Math.min(SCREEN_WIDTH * 0.72, SCREEN_HEIGHT * 0.42, 340);

    const circleAnimation = useAnimatedStyle(() => {
        const scale = withSpring(
            interpolate(
                x.value,
                [
                    (index - 1) * SCREEN_WIDTH,
                    index * SCREEN_WIDTH,
                    (index + 1) * SCREEN_WIDTH,
                ],
                [1, 3.2, 1],
                Extrapolation.CLAMP
            ),
            { damping: 12, stiffness: 90 }
        );

        return {
            transform: [{ scale }],
        };
    });

    const lottieAnimation = useAnimatedStyle(() => {
        const translateY = withSpring(
            interpolate(
                x.value,
                [
                    (index - 1) * SCREEN_WIDTH,
                    index * SCREEN_WIDTH,
                    (index + 1) * SCREEN_WIDTH,
                ],
                [60, 0, -60],
                Extrapolation.CLAMP
            ),
            { damping: 12, stiffness: 80 }
        );

        return {
            transform: [{ translateY }],
        };
    });

    return (
        <View style={[styles.container, { width: SCREEN_WIDTH }]}>
            <View style={styles.circleContainer}>
                <Animated.View
                    style={[
                        styles.circle,
                        {
                            backgroundColor: item.backgroundColor,
                            width: SCREEN_WIDTH * 1.1,
                            height: SCREEN_WIDTH * 1.1,
                            borderRadius: SCREEN_WIDTH * 0.55,
                        },
                        circleAnimation,
                    ]}
                />
            </View>

            <Animated.View style={[styles.lottieWrap, lottieAnimation]}>
                <LottieView
                    source={item.imageUrl}
                    style={{
                        width: lottieSize,
                        height: lottieSize,
                    }}
                    autoPlay
                    loop
                />
            </Animated.View>

            <View style={styles.textBlock}>
                <Text style={[styles.text, { color: item.textColor }]}>
                    {item.text}
                </Text>
                {item.subtitle ? (
                    <Text style={styles.subtitle}>{item.subtitle}</Text>
                ) : null}
            </View>
        </View>
    );
};

export default OnBoardingItems;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingBottom: 110,
    },
    circleContainer: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: "center",
        alignItems: "center",
    },
    circle: {
        position: "absolute",
        opacity: 0.85,
    },
    lottieWrap: {
        marginBottom: 20,
    },
    textBlock: {
        maxWidth: 520,
        paddingHorizontal: 28,
        alignItems: "center",
    },
    text: {
        fontSize: 28,
        fontWeight: "800",
        textAlign: "center",
        marginBottom: 12,
    },
    subtitle: {
        fontSize: 15,
        lineHeight: 22,
        color: "#475569",
        textAlign: "center",
    },
});
