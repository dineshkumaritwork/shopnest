import { View, StyleSheet, useWindowDimensions } from "react-native";
import React from "react";
import {
    OnBoardingPaginationParams,
} from "../../TypesCheck/OnboardingTypesCheck";
import Animated, {
    Extrapolation,
    interpolate,
    SharedValue,
    useAnimatedStyle,
} from "react-native-reanimated";

const OnBoardingPagination: React.FC<OnBoardingPaginationParams> = ({ data, x }) => {
    const { width: screenWidth } = useWindowDimensions();

    return (
        <View style={styles.paginationContainer}>
            {data.map((item, index) => (
                <PaginationDot
                    key={item._id}
                    index={index}
                    x={x}
                    screenWidth={screenWidth || 375}
                />
            ))}
        </View>
    );
};

const PaginationDot = ({
    index,
    x,
    screenWidth,
}: {
    index: number;
    x: SharedValue<number>;
    screenWidth: number;
}) => {
    const animatedDotStyle = useAnimatedStyle(() => {
        const width = interpolate(
            x.value,
            [
                (index - 1) * screenWidth,
                index * screenWidth,
                (index + 1) * screenWidth,
            ],
            [10, 28, 10],
            Extrapolation.CLAMP
        );

        const opacity = interpolate(
            x.value,
            [
                (index - 1) * screenWidth,
                index * screenWidth,
                (index + 1) * screenWidth,
            ],
            [0.35, 1, 0.35],
            Extrapolation.CLAMP
        );

        return {
            width,
            opacity,
        };
    });

    return <Animated.View style={[styles.dot, animatedDotStyle]} />;
};

export default OnBoardingPagination;

const styles = StyleSheet.create({
    paginationContainer: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        height: 40,
    },
    dot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: "#2563EB",
        marginHorizontal: 5,
    },
});
