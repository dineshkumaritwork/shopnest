import React, { useState, useRef, useEffect } from "react";
import {
    View,
    Image,
    Animated,
    StyleSheet,
    TouchableOpacity,
    useWindowDimensions,
    Text,
    LayoutChangeEvent,
} from "react-native";
import { useInterval } from "../../Hooks/UseInterval";
import { normalizeImageUrl } from "../../config/api";

export interface BannerSlide {
    image: string;
    title?: string;
    subtitle?: string;
    badge?: string;
}

interface ImageProps {
    images: (string | BannerSlide)[];
}

const ImageSlider = ({ images }: ImageProps) => {
    const { width: windowWidth } = useWindowDimensions();
    const [measuredWidth, setMeasuredWidth] = useState<number>(0);
    const slideWidth = measuredWidth > 0 ? measuredWidth : Math.max(windowWidth - 32, 280);
    const animation = useRef(new Animated.Value(0)).current;
    const [currentImage, setCurrentImage] = useState(0);

    const slides: BannerSlide[] = images.map((entry) =>
        typeof entry === "string"
            ? { image: normalizeImageUrl(entry) }
            : { ...entry, image: normalizeImageUrl(entry.image) }
    );

    useEffect(() => {
        Animated.timing(animation, {
            toValue: -slideWidth * currentImage,
            duration: 360,
            useNativeDriver: true,
        }).start();
    }, [animation, currentImage, slideWidth]);

    const handleAnimation = (index?: number) => {
        if (slides.length <= 1) return;
        let newIndex = index !== undefined ? index : currentImage + 1;
        if (newIndex >= slides.length) {
            newIndex = 0;
        }
        setCurrentImage(newIndex);
    };

    const handleViewportLayout = (e: LayoutChangeEvent) => {
        const w = Math.round(e.nativeEvent.layout.width);
        if (w > 0 && w !== measuredWidth) {
            setMeasuredWidth(w);
        }
    };

    useInterval(() => handleAnimation(), slides.length > 1 ? 4000 : null);

    if (slides.length === 0) {
        return null;
    }

    return (
        <View style={styles.outerWrapper}>
            <View
                style={styles.viewport}
                onLayout={handleViewportLayout}
            >
                <Animated.View
                    style={[
                        styles.imageContainer,
                        { transform: [{ translateX: animation }] },
                    ]}
                >
                    {slides.map((slide, index) => (
                        <View
                            key={index}
                            style={[styles.slideFrame, { width: slideWidth }]}
                        >
                            <Image
                                source={{ uri: slide.image }}
                                style={[styles.image, { width: slideWidth }]}
                            />
                            {slide.title ? (
                                <View style={styles.overlay}>
                                    {slide.badge ? (
                                        <View style={styles.badge}>
                                            <Text style={styles.badgeText}>
                                                {slide.badge}
                                            </Text>
                                        </View>
                                    ) : null}
                                    <Text style={styles.slideTitle}>
                                        {slide.title}
                                    </Text>
                                    {slide.subtitle ? (
                                        <Text style={styles.slideSubtitle}>
                                            {slide.subtitle}
                                        </Text>
                                    ) : null}
                                </View>
                            ) : null}
                        </View>
                    ))}
                </Animated.View>
            </View>

            <View style={styles.indicatorContainer}>
                {slides.map((_, index) => (
                    <TouchableOpacity
                        key={index}
                        onPress={() => handleAnimation(index)}
                        style={[
                            styles.indicator,
                            index === currentImage
                                ? styles.activeIndicator
                                : undefined,
                        ]}
                    />
                ))}
            </View>
        </View>
    );
};

export default ImageSlider;

const styles = StyleSheet.create({
    outerWrapper: {
        paddingHorizontal: 16,
        marginTop: 14,
    },
    viewport: {
        width: "100%",
        height: 196,
        borderRadius: 16,
        overflow: "hidden",
        backgroundColor: "#0F172A",
    },
    imageContainer: {
        flexDirection: "row",
    },
    slideFrame: {
        height: 196,
        position: "relative",
    },
    image: {
        resizeMode: "cover",
        height: 196,
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: "rgba(15, 23, 42, 0.45)",
        justifyContent: "flex-end",
        padding: 18,
    },
    badge: {
        alignSelf: "flex-start",
        backgroundColor: "#2563EB",
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 999,
        marginBottom: 8,
    },
    badgeText: {
        color: "#FFFFFF",
        fontSize: 11,
        fontWeight: "700",
        letterSpacing: 0.4,
    },
    slideTitle: {
        color: "#FFFFFF",
        fontSize: 20,
        fontWeight: "800",
    },
    slideSubtitle: {
        color: "#E2E8F0",
        fontSize: 13,
        marginTop: 4,
    },
    indicatorContainer: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        marginTop: 10,
    },
    indicator: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginHorizontal: 4,
        backgroundColor: "#CBD5E1",
    },
    activeIndicator: {
        width: 22,
        backgroundColor: "#2563EB",
    },
});
