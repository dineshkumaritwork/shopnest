import mongoose, { Schema, Document } from "mongoose";

export interface CategoryDocument extends Document {
    name: string;
    images: string[];
}

const CategorySchema = new Schema<CategoryDocument>(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        images: {
            type: [String],
            default: [],
        },
    },
    {
        collection: "categories",
        toJSON: {
            transform(_doc, ret: Record<string, unknown>) {
                delete ret.__v;
            },
        },
        timestamps: true,
    }
);

const CATEGORIES =
    (mongoose.models.Category as mongoose.Model<CategoryDocument>) ||
    mongoose.model<CategoryDocument>("Category", CategorySchema);

export { CATEGORIES };
