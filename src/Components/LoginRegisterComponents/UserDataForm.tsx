import React, { useEffect, useRef, useState } from "react";
import {
    Animated,
    StyleSheet,
    Easing,
    TextInput,
    View,
    KeyboardTypeOptions,
} from "react-native";

export interface IUserForm {
    label: string;
    duration?: number;
    labelColor?: string;
    text?: string;
    updateText?: (text: string) => void;
    secureTextEntry?: boolean;
    keyboardType?: KeyboardTypeOptions;
    editable?: boolean;
}

export const UserDataForm: React.FC<IUserForm> = ({
    label,
    duration = 180,
    labelColor = "#64748B",
    text = "",
    updateText,
    secureTextEntry = false,
    keyboardType = "default",
    editable = true,
}) => {
    const [isFocused, setIsFocused] = useState(false);
    const animatedLabel = useRef(new Animated.Value(text ? 1 : 0)).current;

    useEffect(() => {
        Animated.timing(animatedLabel, {
            toValue: isFocused || text.length > 0 ? 1 : 0,
            duration,
            easing: Easing.out(Easing.ease),
            useNativeDriver: false,
        }).start();
    }, [animatedLabel, duration, isFocused, text]);

    const labelStyle = {
        top: animatedLabel.interpolate({
            inputRange: [0, 1],
            outputRange: [16, -9],
        }),
        fontSize: animatedLabel.interpolate({
            inputRange: [0, 1],
            outputRange: [15, 12],
        }),
        color: isFocused ? "#2563EB" : labelColor,
    };

    return (
        <View style={[styles.wrapper, isFocused && styles.wrapperFocused]}>
            <Animated.Text style={[styles.floatingLabel, labelStyle]}>
                {label}
            </Animated.Text>
            <TextInput
                value={text}
                onChangeText={updateText}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                secureTextEntry={secureTextEntry}
                keyboardType={keyboardType}
                editable={editable}
                style={styles.input}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    wrapper: {
        width: "100%",
        borderWidth: 1,
        borderColor: "#CBD5E1",
        borderRadius: 12,
        backgroundColor: "#FFFFFF",
        paddingHorizontal: 14,
        paddingVertical: 12,
        marginBottom: 14,
        position: "relative",
    },
    wrapperFocused: {
        borderColor: "#2563EB",
    },
    floatingLabel: {
        position: "absolute",
        left: 12,
        backgroundColor: "#FFFFFF",
        paddingHorizontal: 4,
        fontWeight: "500",
    },
    input: {
        fontSize: 15,
        color: "#0F172A",
        paddingVertical: 2,
    },
});

export default UserDataForm;
