import { Request, Response } from "express";
import { validationResult } from "express-validator";
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import User from "../Models/UserModel";
import { signAuthToken } from "../Middlewares/AuthMiddleware";

const SALT_ROUNDS = 10;

const isBcryptHash = (value: string): boolean =>
    /^\$2[aby]\$\d{2}\$/.test(value);

export const userRegistration = async (req: Request, res: Response): Promise<void> => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        const firstMsg = errors.array()[0]?.msg || "Dữ liệu đăng ký không hợp lệ.";
        res.status(400).json({
            error: firstMsg,
            message: firstMsg,
            errors: errors.array(),
        });
        return;
    }

    const firstName = String(req.body.firstName || "").trim();
    const lastName = String(req.body.lastName || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const mobileNo = String(req.body.mobileNo || "").trim();
    const password = String(req.body.password || "");

    try {
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            res.status(400).json({
                error: "Email đã tồn tại!",
                message: "Email đã tồn tại!",
            });
            return;
        }

        const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
        const newUser = new User({
            firstName,
            lastName,
            email,
            mobileNo,
            password: hashedPassword,
        });
        await newUser.save();

        const token = signAuthToken({
            userId: String(newUser._id),
            email: newUser.email,
        });

        res.status(201).json({
            message: "Đăng ký tài khoản thành công!",
            _id: newUser._id,
            email: newUser.email,
            token,
            user: newUser.toJSON(),
        });
    } catch (error: unknown) {
        const err = error as Error;
        res.status(500).json({ error: err.message, message: err.message });
    }
};

export const userLogin = async (req: Request, res: Response): Promise<void> => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        const firstMsg = errors.array()[0]?.msg || "Thông tin đăng nhập không hợp lệ.";
        res.status(400).json({
            error: firstMsg,
            message: firstMsg,
            errors: errors.array(),
        });
        return;
    }

    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    try {
        const user = await User.findOne({ email });
        if (!user) {
            res.status(401).json({
                error: "Email hoặc mật khẩu không đúng!",
                message: "Email hoặc mật khẩu không đúng!",
            });
            return;
        }

        let passwordValid = false;
        if (isBcryptHash(user.password)) {
            passwordValid = await bcrypt.compare(password, user.password);
        } else {
            // Legacy migration path for accounts created before bcrypt hashing was added
            passwordValid = user.password === password;
            if (passwordValid) {
                user.password = await bcrypt.hash(password, SALT_ROUNDS);
                await user.save();
            }
        }

        if (!passwordValid) {
            res.status(401).json({
                error: "Email hoặc mật khẩu không đúng!",
                message: "Email hoặc mật khẩu không đúng!",
            });
            return;
        }

        const token = signAuthToken({
            userId: String(user._id),
            email: user.email,
        });

        res.status(200).json({
            message: "Đăng nhập thành công!",
            token,
            user: user.toJSON(),
        });
    } catch (error: unknown) {
        const err = error as Error;
        res.status(500).json({ error: err.message, message: err.message });
    }
};

export const getUserProfile = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        res.status(400).json({ error: "ID người dùng không hợp lệ.", message: "Invalid user ID." });
        return;
    }

    try {
        const user = await User.findById(id).select("-password");
        if (!user) {
            res.status(404).json({ error: "Không tìm thấy người dùng.", message: "User not found." });
            return;
        }
        res.status(200).json({ user });
    } catch (error: unknown) {
        const err = error as Error;
        res.status(500).json({ error: err.message, message: err.message });
    }
};

export const updateUserProfile = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        res.status(400).json({ error: "ID người dùng không hợp lệ.", message: "Invalid user ID." });
        return;
    }

    try {
        const user = await User.findById(id);
        if (!user) {
            res.status(404).json({ error: "Không tìm thấy người dùng.", message: "User not found." });
            return;
        }

        const { firstName, lastName, mobileNo, currentPassword, newPassword } = req.body;

        if (typeof firstName === "string" && firstName.trim()) {
            user.firstName = firstName.trim();
        }
        if (typeof lastName === "string" && lastName.trim()) {
            user.lastName = lastName.trim();
        }
        if (typeof mobileNo === "string" && mobileNo.trim()) {
            user.mobileNo = mobileNo.trim();
        }

        if (typeof newPassword === "string" && newPassword.length > 0) {
            if (newPassword.length < 6) {
                res.status(400).json({
                    error: "Mật khẩu mới phải từ 6 ký tự trở lên.",
                    message: "Mật khẩu mới phải từ 6 ký tự trở lên.",
                });
                return;
            }
            if (!currentPassword) {
                res.status(400).json({
                    error: "Vui lòng nhập mật khẩu hiện tại để đổi mật khẩu.",
                    message: "Current password is required.",
                });
                return;
            }
            const validCurrent = isBcryptHash(user.password)
                ? await bcrypt.compare(String(currentPassword), user.password)
                : user.password === String(currentPassword);
            if (!validCurrent) {
                res.status(401).json({
                    error: "Mật khẩu hiện tại không chính xác.",
                    message: "Mật khẩu hiện tại không chính xác.",
                });
                return;
            }
            user.password = await bcrypt.hash(newPassword, SALT_ROUNDS);
        }

        await user.save();

        res.status(200).json({
            message: "Cập nhật thông tin hồ sơ thành công!",
            user: user.toJSON(),
        });
    } catch (error: unknown) {
        const err = error as Error;
        res.status(500).json({ error: err.message, message: err.message });
    }
};

export const addUserAddress = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        res.status(400).json({ error: "ID người dùng không hợp lệ.", message: "Invalid user ID." });
        return;
    }

    try {
        const user = await User.findById(id);
        if (!user) {
            res.status(404).json({ error: "Không tìm thấy người dùng.", message: "User not found." });
            return;
        }

        const firstName = String(req.body.firstName || user.firstName).trim();
        const lastName = String(req.body.lastName || user.lastName).trim();
        const email = String(req.body.email || user.email).trim();
        const mobileNo = String(req.body.mobileNo || user.mobileNo).trim();
        const streetAddress = String(req.body.address || req.body.deliveryInfo || "").trim();
        const city = String(req.body.city || "").trim();
        const region = String(req.body.region || "").trim();
        const isDefault = Boolean(req.body.isDefault) || user.deliveryInfo.length === 0;

        if (!streetAddress || !city || !mobileNo) {
            res.status(400).json({
                error: "Vui lòng nhập đầy đủ địa chỉ, tỉnh/thành phố và số điện thoại.",
                message: "Address, city, and mobile number are required.",
            });
            return;
        }

        if (isDefault) {
            user.deliveryInfo.forEach((addr) => {
                addr.isDefault = false;
            });
        }

        user.deliveryInfo.push({
            firstName,
            lastName,
            email,
            mobileNo,
            address: streetAddress,
            deliveryInfo: streetAddress,
            region,
            city,
            isDefault,
        });

        await user.save();

        res.status(201).json({
            message: "Đã thêm địa chỉ giao hàng!",
            user: user.toJSON(),
            deliveryInfo: user.deliveryInfo,
        });
    } catch (error: unknown) {
        const err = error as Error;
        res.status(500).json({ error: err.message, message: err.message });
    }
};

export const deleteUserAddress = async (req: Request, res: Response): Promise<void> => {
    const { id, addressId } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        res.status(400).json({ error: "ID người dùng không hợp lệ.", message: "Invalid user ID." });
        return;
    }

    try {
        const user = await User.findById(id);
        if (!user) {
            res.status(404).json({ error: "Không tìm thấy người dùng.", message: "User not found." });
            return;
        }

        const subdoc = user.deliveryInfo.id(addressId);
        if (!subdoc) {
            res.status(404).json({ error: "Không tìm thấy địa chỉ.", message: "Address not found." });
            return;
        }

        subdoc.deleteOne();
        if (user.deliveryInfo.length > 0 && !user.deliveryInfo.some((a) => a.isDefault)) {
            user.deliveryInfo[0].isDefault = true;
        }

        await user.save();

        res.status(200).json({
            message: "Đã xóa địa chỉ giao hàng!",
            user: user.toJSON(),
            deliveryInfo: user.deliveryInfo,
        });
    } catch (error: unknown) {
        const err = error as Error;
        res.status(500).json({ error: err.message, message: err.message });
    }
};
