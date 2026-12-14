import { Text, StyleSheet } from "react-native";
import React, { useEffect } from "react";
import Animated, {
    useSharedValue,
    withTiming,
    useAnimatedStyle,
    Easing,
} from "react-native-reanimated";

interface DisplayMessageProps {
    message?: string;
    visible?: boolean;
}

const DisplayMessage: React.FC<DisplayMessageProps> = ({
    message,
    visible = false,
}) => {
    const opacity = useSharedValue(0);
    const translateY = useSharedValue(24);

    useEffect(() => {
        if (visible) {
            opacity.value = withTiming(1, {
                duration: 240,
                easing: Easing.out(Easing.exp),
            });
            translateY.value = withTiming(0, { duration: 240 });
        } else {
            opacity.value = withTiming(0, { duration: 200 });
            translateY.value = withTiming(24, { duration: 200 });
        }
    }, [opacity, translateY, visible]);

    const animatedStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
        transform: [{ translateY: translateY.value }],
    }));

    if (!visible && !message) {
        return null;
    }

    return (
        <Animated.View
            pointerEvents="none"
            style={[styles.container, animatedStyle]}
        >
            <Text style={styles.text}>{message}</Text>
        </Animated.View>
    );
};

export default DisplayMessage;

const styles = StyleSheet.create({
    container: {
        zIndex: 9999,
        backgroundColor: "rgba(15, 23, 42, 0.92)",
        position: "absolute",
        bottom: 88,
        maxWidth: 420,
        width: "88%",
        alignSelf: "center",
        paddingVertical: 13,
        paddingHorizontal: 18,
        borderRadius: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 6,
    },
    text: {
        fontSize: 14,
        fontWeight: "600",
        color: "#FFFFFF",
        textAlign: "center",
    },
});
