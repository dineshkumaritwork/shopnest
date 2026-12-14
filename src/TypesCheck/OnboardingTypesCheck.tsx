import { AnimationObject } from "lottie-react-native";
import Animated, { AnimatedRef, SharedValue } from "react-native-reanimated";

export interface OnBoardingPrograms {
    _id: string;
    text: string;
    subtitle?: string;
    textColor: string;
    backgroundColor: string;
    imageUrl: AnimationObject;
}

export interface OnBoardingItemsObj {
    item: OnBoardingPrograms;
    index: number;
    x: SharedValue<number>;
}

export interface OnBoardingPaginationParams {
    data: OnBoardingPrograms[];
    x: SharedValue<number>;
}

export interface OnBoardingDotParams {
    index: number;
    x: SharedValue<number>;
}

export interface OnBoardingButtonParams {
    flatListIndex: SharedValue<number>;
    flatListRef: AnimatedRef<Animated.FlatList<OnBoardingPrograms>>;
    itemLength: number;
    x: SharedValue<number>;
}
