import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { ProductListParams, CartItem, CartState } from "../TypesCheck/productCartTypes";

const initialState: CartState = {
    cart: [],
    length: 0,
    totalPrice: 0,
};

const syncCartTotals = (state: CartState) => {
    state.length = state.cart.length;
    const rawTotal = state.cart.reduce(
        (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0),
        0
    );
    state.totalPrice = Math.round(rawTotal * 100) / 100;
};

export const CartSlice = createSlice({
    name: "cart",
    initialState,
    reducers: {
        addToCart: (
            state,
            action: PayloadAction<ProductListParams & { addQty?: number }>
        ) => {
            const addQty = Math.max(1, action.payload.addQty ?? 1);
            const stockLimit =
                action.payload.quantity > 0 ? action.payload.quantity : 99;

            const existingItem = state.cart.find(
                (item) => item._id === action.payload._id
            );

            if (!existingItem) {
                const clampedQty = Math.min(addQty, stockLimit);
                const newItem: CartItem = {
                    ...action.payload,
                    quantity: clampedQty,
                    stockLimit,
                };
                state.cart.push(newItem);
            } else {
                const limit = existingItem.stockLimit ?? stockLimit;
                existingItem.quantity = Math.min(existingItem.quantity + addQty, limit);
            }

            syncCartTotals(state);
        },

        increaseQuantity: (state, action: PayloadAction<string>) => {
            const item = state.cart.find((i) => i._id === action.payload);
            if (item) {
                const limit = item.stockLimit ?? 99;
                if (item.quantity < limit) {
                    item.quantity += 1;
                }
            }
            syncCartTotals(state);
        },

        decreaseQuantity: (state, action: PayloadAction<string>) => {
            const item = state.cart.find((i) => i._id === action.payload);
            if (item) {
                if (item.quantity > 1) {
                    item.quantity -= 1;
                } else {
                    state.cart = state.cart.filter((i) => i._id !== action.payload);
                }
            }
            syncCartTotals(state);
        },

        removeFromCart: (state, action: PayloadAction<string>) => {
            state.cart = state.cart.filter((i) => i._id !== action.payload);
            syncCartTotals(state);
        },

        clearCart: (state) => {
            state.cart = [];
            state.length = 0;
            state.totalPrice = 0;
        },
    },
});

export const {
    addToCart,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
} = CartSlice.actions;

export default CartSlice.reducer;
