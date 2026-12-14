export interface ProductListParams {
    _id: string;
    idProduct?: number;
    images: string[];
    name: string;
    price: number;
    oldPrice?: number;
    color?: string;
    size?: string;
    description?: string;
    quantity: number;
    inStock?: boolean;
    isFeatured?: boolean;
    category?: string;
    view?: number;
}

export interface CartItem extends ProductListParams {
    quantity: number;
    stockLimit?: number;
}

export interface CartState {
    cart: CartItem[];
    length: number;
    totalPrice: number;
}
