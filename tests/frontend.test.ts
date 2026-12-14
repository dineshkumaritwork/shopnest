import test from "node:test";
import assert from "node:assert/strict";
import cartReducer, {
    addToCart,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
} from "../src/redux/CartReducer";
import wishlistReducer, {
    toggleWishlist,
    removeFromWishlist,
    clearWishlist,
} from "../src/redux/WishlistReducer";
import { formatCurrency, calculateDiscountPercent } from "../src/utils/price";
import { CartState, ProductListParams } from "../src/TypesCheck/productCartTypes";

const sampleMoto: ProductListParams = {
    _id: "prod-cbr600rr",
    name: "Honda CBR600RR",
    images: ["http://localhost:9000/assets/CBR600RR-1740807097218.jpg"],
    price: 12199,
    oldPrice: 13499,
    quantity: 3, // stock limit
    inStock: true,
};

const sampleDrink: ProductListParams = {
    _id: "prod-negroni",
    name: "Negroni Reserve",
    images: ["http://localhost:9000/assets/Negroni-1740806588310.png"],
    price: 68.5,
    oldPrice: 85,
    quantity: 10,
    inStock: true,
};

test("CartReducer: adds items, respects stockLimit, and accurately recalculates totalPrice", () => {
    let state: CartState = { cart: [], length: 0, totalPrice: 0 };

    state = cartReducer(state, addToCart(sampleMoto));
    assert.equal(state.length, 1);
    assert.equal(state.cart[0].quantity, 1);
    assert.equal(state.cart[0].stockLimit, 3);
    assert.equal(state.totalPrice, 12199);

    // Increase up to stock limit (3), then ensure 4th increment is clamped
    state = cartReducer(state, increaseQuantity(sampleMoto._id));
    state = cartReducer(state, increaseQuantity(sampleMoto._id));
    state = cartReducer(state, increaseQuantity(sampleMoto._id));
    assert.equal(state.cart[0].quantity, 3);
    assert.equal(state.totalPrice, 36597);
});

test("CartReducer regression: decreasing quantity from 1 to 0 removes item and zeroes totalPrice", () => {
    let state: CartState = { cart: [], length: 0, totalPrice: 0 };

    state = cartReducer(state, addToCart(sampleDrink));
    assert.equal(state.totalPrice, 68.5);

    // Previously, decreasing quantity=1 removed item from cart[] without subtracting price from totalPrice!
    state = cartReducer(state, decreaseQuantity(sampleDrink._id));
    assert.equal(state.cart.length, 0);
    assert.equal(state.length, 0);
    assert.equal(state.totalPrice, 0);
});

test("CartReducer: handles multi-item cart, removeFromCart, and clearCart", () => {
    let state: CartState = { cart: [], length: 0, totalPrice: 0 };

    state = cartReducer(state, addToCart({ ...sampleMoto, addQty: 2 }));
    state = cartReducer(state, addToCart({ ...sampleDrink, addQty: 2 }));
    assert.equal(state.length, 2);
    assert.equal(state.totalPrice, 12199 * 2 + 68.5 * 2);

    state = cartReducer(state, removeFromCart(sampleMoto._id));
    assert.equal(state.length, 1);
    assert.equal(state.totalPrice, 137);

    state = cartReducer(state, clearCart());
    assert.equal(state.length, 0);
    assert.equal(state.totalPrice, 0);
});

test("WishlistReducer: toggles, removes, and clears items cleanly", () => {
    let state = wishlistReducer(undefined, toggleWishlist(sampleMoto));
    assert.equal(state.items.length, 1);

    state = wishlistReducer(state, toggleWishlist(sampleDrink));
    assert.equal(state.items.length, 2);

    // Toggling existing item removes it
    state = wishlistReducer(state, toggleWishlist(sampleMoto));
    assert.equal(state.items.length, 1);
    assert.equal(state.items[0]._id, sampleDrink._id);

    state = wishlistReducer(state, removeFromWishlist(sampleDrink._id));
    assert.equal(state.items.length, 0);

    state = wishlistReducer(state, toggleWishlist(sampleMoto));
    state = wishlistReducer(state, clearWishlist());
    assert.equal(state.items.length, 0);
});

test("Price & discount utilities handle valid and edge-case inputs safely", () => {
    assert.equal(formatCurrency(12199), "$12,199.00");
    assert.equal(formatCurrency(68.5), "$68.50");
    assert.equal(formatCurrency(NaN), "$0.00");

    assert.equal(calculateDiscountPercent(12199, 13499), 10);
    assert.equal(calculateDiscountPercent(100, 100), 0);
    assert.equal(calculateDiscountPercent(120, 100), 0);
    assert.equal(calculateDiscountPercent(80, 0), 0);
    assert.equal(calculateDiscountPercent(80, undefined), 0);
});
