export interface OrderItemInput {
    productId: string;
    name: string;
    price: number;
    quantity: number;
    image?: string;
    color?: string;
    size?: string;
}

export interface ShippingAddressInput {
    firstName: string;
    lastName: string;
    email?: string;
    mobileNo: string;
    address: string;
    city: string;
    region?: string;
}

export interface CreateOrderParams {
    userId?: string;
    items: OrderItemInput[];
    shippingAddress: ShippingAddressInput;
    paymentMethod: string;
    note?: string;
}
