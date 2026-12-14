import { ProductListParams } from "./productCartTypes";

export { ProductListParams };

export interface CategoryItemParams {
    _id: string;
    name: string;
    images: string[];
}

export interface FetchProductsParam {
    data: {
        Products: ProductListParams[];
        results: ProductListParams[];
    };
}
