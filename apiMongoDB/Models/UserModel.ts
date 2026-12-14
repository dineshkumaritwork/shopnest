import mongoose, { Schema, Document, Types } from "mongoose";

export interface UserAddressSubdoc {
    _id?: Types.ObjectId;
    firstName: string;
    lastName: string;
    email?: string;
    mobileNo: string;
    address: string;
    deliveryInfo: string;
    region: string;
    city: string;
    isDefault?: boolean;
}

export interface UserDocument extends Document {
    firstName: string;
    lastName: string;
    email: string;
    mobileNo: string;
    password: string;
    deliveryInfo: Types.DocumentArray<UserAddressSubdoc>;
}

const AddressSchema = new Schema<UserAddressSubdoc>(
    {
        firstName: { type: String, required: true, trim: true },
        lastName: { type: String, required: true, trim: true },
        email: { type: String, trim: true, default: "" },
        mobileNo: { type: String, required: true, trim: true },
        address: { type: String, trim: true, default: "" },
        deliveryInfo: { type: String, trim: true, default: "" },
        region: { type: String, trim: true, default: "" },
        city: { type: String, required: true, trim: true },
        isDefault: { type: Boolean, default: false },
    },
    { _id: true }
);

const UserSchema = new Schema<UserDocument>(
    {
        firstName: { type: String, required: true, trim: true },
        lastName: { type: String, required: true, trim: true },
        email: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
        },
        mobileNo: { type: String, required: true, trim: true },
        password: { type: String, required: true },
        deliveryInfo: {
            type: [AddressSchema],
            default: [],
        },
    },
    {
        toJSON: {
            transform(_doc, ret: Record<string, unknown>) {
                delete ret.password;
                delete ret.__v;
            },
        },
        timestamps: true,
    }
);

const User =
    (mongoose.models.User as mongoose.Model<UserDocument>) ||
    mongoose.model<UserDocument>("User", UserSchema);

export default User;
