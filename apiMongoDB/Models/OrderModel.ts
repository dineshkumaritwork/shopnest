import mongoose, { Schema, Document, Types } from "mongoose";

export interface OrderItemDoc {
    productId?: Types.ObjectId | string;
    name: string;
    price: number;
    quantity: number;
    image?: string;
    color?: string;
    size?: string;
}

export interface ShippingAddressDoc {
    firstName: string;
    lastName: string;
    email?: string;
    mobileNo: string;
    address: string;
    city: string;
    region?: string;
}

export type OrderStatus = "Pending" | "Confirmed" | "Shipped" | "Delivered" | "Cancelled";

export interface OrderDocument extends Document {
    orderCode: string;
    userId?: Types.ObjectId;
    items: OrderItemDoc[];
    shippingAddress: ShippingAddressDoc;
    paymentMethod: string;
    paymentStatus: "Pending" | "Paid" | "Refunded";
    status: OrderStatus;
    totalAmount: number;
    note?: string;
}

const OrderItemSchema = new Schema<OrderItemDoc>(
    {
        productId: { type: String },
        name: { type: String, required: true, trim: true },
        price: { type: Number, required: true, min: 0 },
        quantity: { type: Number, required: true, min: 1 },
        image: { type: String, default: "" },
        color: { type: String, default: "" },
        size: { type: String, default: "" },
    },
    { _id: false }
);

const ShippingAddressSchema = new Schema<ShippingAddressDoc>(
    {
        firstName: { type: String, required: true, trim: true },
        lastName: { type: String, required: true, trim: true },
        email: { type: String, trim: true, default: "" },
        mobileNo: { type: String, required: true, trim: true },
        address: { type: String, required: true, trim: true },
        city: { type: String, required: true, trim: true },
        region: { type: String, trim: true, default: "" },
    },
    { _id: false }
);

const OrderSchema = new Schema<OrderDocument>(
    {
        orderCode: { type: String, required: true, unique: true, index: true },
        userId: { type: Schema.Types.ObjectId, ref: "User", index: true },
        items: { type: [OrderItemSchema], required: true },
        shippingAddress: { type: ShippingAddressSchema, required: true },
        paymentMethod: { type: String, required: true, trim: true },
        paymentStatus: {
            type: String,
            enum: ["Pending", "Paid", "Refunded"],
            default: "Pending",
        },
        status: {
            type: String,
            enum: ["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"],
            default: "Pending",
        },
        totalAmount: { type: Number, required: true, min: 0 },
        note: { type: String, trim: true, default: "" },
    },
    {
        toJSON: {
            transform(_doc, ret: Record<string, unknown>) {
                delete ret.__v;
            },
        },
        timestamps: true,
    }
);

const ORDERS =
    (mongoose.models.Order as mongoose.Model<OrderDocument>) ||
    mongoose.model<OrderDocument>("Order", OrderSchema);

export { ORDERS };
