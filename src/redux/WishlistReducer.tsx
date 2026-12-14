import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { ProductListParams } from "../TypesCheck/productCartTypes";

export interface WishlistState {
    items: ProductListParams[];
}

const initialState: WishlistState = {
    items: [],
};

export const WishlistSlice = createSlice({
    name: "wishlist",
    initialState,
    reducers: {
        toggleWishlist: (state, action: PayloadAction<ProductListParams>) => {
            const exists = state.items.some((item) => item._id === action.payload._id);
            if (exists) {
                state.items = state.items.filter((item) => item._id !== action.payload._id);
            } else {
                state.items.push(action.payload);
            }
        },
        removeFromWishlist: (state, action: PayloadAction<string>) => {
            state.items = state.items.filter((item) => item._id !== action.payload);
        },
        clearWishlist: (state) => {
            state.items = [];
        },
    },
});

export const { toggleWishlist, removeFromWishlist, clearWishlist } =
    WishlistSlice.actions;

export default WishlistSlice.reducer;
