import mongoose, { Schema, Document } from "mongoose";

export interface ProductDocument extends Document {
    name: string;
    images: string[];
    price: number;
    oldPrice: number;
    description: string;
    quantity: number;
    inStock: boolean;
    isFeatured: boolean;
    category: mongoose.Types.ObjectId;
    color?: string;
    size?: string;
    view: number;
}

const ProductSchema = new Schema<ProductDocument>(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        images: [
            {
                type: String,
                required: true,
            },
        ],
        price: {
            type: Number,
            required: true,
            min: 0,
            default: 0,
        },
        oldPrice: {
            type: Number,
            min: 0,
            default: 0,
        },
        description: {
            type: String,
            required: true,
            default: "",
        },
        quantity: {
            type: Number,
            required: true,
            min: 0,
            max: 99999,
            default: 0,
        },
        inStock: {
            type: Boolean,
            default: true,
        },
        isFeatured: {
            type: Boolean,
            default: false,
        },
        category: {
            type: Schema.Types.ObjectId,
            ref: "Category",
            required: true,
        },
        color: {
            type: String,
            trim: true,
        },
        size: {
            type: String,
            trim: true,
        },
        view: {
            type: Number,
            default: 0,
        },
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

const PRODUCTS =
    (mongoose.models.Product as mongoose.Model<ProductDocument>) ||
    mongoose.model<ProductDocument>("Product", ProductSchema);

export { PRODUCTS };
