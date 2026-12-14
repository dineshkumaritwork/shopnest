import { ProductListParams } from "./productCartTypes";

export interface IProductProps {
    item: ProductListParams;
    productProps?: {
        imageBg?: string;
        onPress?: () => void;
        onAddToCart?: () => void;
        onToggleWishlist?: () => void;
        isWishlisted?: boolean;
        percentageWidth?: number;
    };
    pStyleProps?: {
        width?: number;
        height?: number;
        marginHorizontal?: number;
        marginBottom?: number;
        resizeMode?: "cover" | "contain" | "stretch" | "repeat" | "center";
    };
}
