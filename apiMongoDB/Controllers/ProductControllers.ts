import { Request, Response } from "express";
import mongoose from "mongoose";
import { PRODUCTS } from "../Models/ProductModel";
import { BASE_URL } from "../config";

const buildAssetBaseUrl = (req: Request): string => {
    if (process.env.BASE_URL) {
        return `${BASE_URL}/assets/`;
    }
    const host = req.get("host");
    if (host) {
        return `${req.protocol}://${host}/assets/`;
    }
    return `${BASE_URL}/assets/`;
};

export const escapeRegex = (input: string): string =>
    input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const parseBoolean = (val: unknown, fallback: boolean): boolean => {
    if (typeof val === "boolean") return val;
    if (typeof val === "string") {
        if (val.toLowerCase() === "true") return true;
        if (val.toLowerCase() === "false") return false;
    }
    return fallback;
};

const parseBodyImages = (rawImages: unknown): string[] => {
    if (Array.isArray(rawImages)) {
        return rawImages.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
    }
    if (typeof rawImages === "string" && rawImages.trim().length > 0) {
        try {
            const parsed = JSON.parse(rawImages);
            if (Array.isArray(parsed)) {
                return parsed.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
            }
        } catch {
            return [rawImages.trim()];
        }
        return [rawImages.trim()];
    }
    return [];
};

export const createProduct = async (req: Request, res: Response): Promise<void> => {
    try {
        const {
            name,
            price,
            oldPrice,
            description,
            quantity,
            inStock,
            isFeatured,
            category,
            color,
            size,
        } = req.body;

        const trimmedName = typeof name === "string" ? name.trim() : "";
        if (!trimmedName || price === undefined || !category) {
            res.status(400).json({
                message: "Vui lòng nhập đầy đủ tên, giá và danh mục sản phẩm.",
                error: "Name, price, and category are required.",
            });
            return;
        }

        if (!mongoose.isValidObjectId(category)) {
            res.status(400).json({
                message: "Mã danh mục không hợp lệ.",
                error: "Invalid category ID.",
            });
            return;
        }

        const numericPrice = Number(price);
        const numericOldPrice = oldPrice !== undefined ? Number(oldPrice) : 0;
        const numericQuantity = quantity !== undefined ? Number(quantity) : 0;

        if (Number.isNaN(numericPrice) || numericPrice < 0 || Number.isNaN(numericQuantity) || numericQuantity < 0) {
            res.status(400).json({
                message: "Giá hoặc số lượng sản phẩm không hợp lệ.",
                error: "Invalid price or quantity.",
            });
            return;
        }

        const files = (req.files as Express.Multer.File[] | undefined) ?? [];
        const assetBase = buildAssetBaseUrl(req);
        const uploadedImages = files.map((file) => `${assetBase}${file.filename}`);
        const bodyImages = parseBodyImages(req.body.images);
        const images = uploadedImages.length > 0 ? uploadedImages : bodyImages;

        const product = new PRODUCTS({
            name: trimmedName,
            images,
            price: numericPrice,
            oldPrice: Number.isNaN(numericOldPrice) ? 0 : numericOldPrice,
            description: typeof description === "string" && description.trim() ? description.trim() : trimmedName,
            quantity: numericQuantity,
            inStock: parseBoolean(inStock, numericQuantity > 0),
            isFeatured: parseBoolean(isFeatured, false),
            category,
            color: typeof color === "string" ? color.trim() : undefined,
            size: typeof size === "string" ? size.trim() : undefined,
        });

        await product.save();
        res.status(201).json({
            message: "Sản phẩm được tạo thành công!",
            product,
        });
    } catch (error) {
        const err = error as Error;
        res.status(500).json({
            message: `Failed to create Product: ${err.message}`,
            error: err.message,
        });
    }
};

export const getProductByCatID = async (req: Request, res: Response): Promise<void> => {
    const { CatID } = req.params;
    if (!mongoose.isValidObjectId(CatID)) {
        res.status(400).json({ message: "Mã danh mục không hợp lệ.", error: "Invalid category ID." });
        return;
    }

    try {
        const result = await PRODUCTS.find({ category: CatID }).sort({ createdAt: -1 });
        res.status(200).json(result);
    } catch (error) {
        const err = error as Error;
        res.status(500).json({ message: `ProductByCatID fetch failed: ${err.message}`, error: err.message });
    }
};

export const getProductByID = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        res.status(400).json({ message: "ID sản phẩm không hợp lệ.", error: "Invalid product ID." });
        return;
    }

    try {
        const result = await PRODUCTS.findByIdAndUpdate(
            id,
            { $inc: { view: 1 } },
            { new: true }
        );
        if (!result) {
            res.status(404).json({ message: "Không tìm thấy sản phẩm.", error: "Product not found." });
            return;
        }
        res.status(200).json(result);
    } catch (error) {
        const err = error as Error;
        res.status(500).json({ message: `Product fetch failed: ${err.message}`, error: err.message });
    }
};

export const getAllProducts = async (req: Request, res: Response): Promise<void> => {
    try {
        const filter: Record<string, unknown> = {};
        if (typeof req.query.category === "string" && mongoose.isValidObjectId(req.query.category)) {
            filter.category = req.query.category;
        }
        if (req.query.featured === "true") {
            filter.isFeatured = true;
        }
        if (typeof req.query.search === "string" && req.query.search.trim()) {
            const safePattern = escapeRegex(req.query.search.trim());
            filter.$or = [
                { name: { $regex: safePattern, $options: "i" } },
                { description: { $regex: safePattern, $options: "i" } },
            ];
        }

        let sortOption: Record<string, 1 | -1> = { createdAt: -1 };
        if (req.query.sort === "price_asc") sortOption = { price: 1 };
        else if (req.query.sort === "price_desc") sortOption = { price: -1 };
        else if (req.query.sort === "popular") sortOption = { view: -1, isFeatured: -1 };

        const result = await PRODUCTS.find(filter).sort(sortOption);
        res.status(200).json(result);
    } catch (error) {
        const err = error as Error;
        res.status(500).json({ message: `Products fetch failed: ${err.message}`, error: err.message });
    }
};

export const getFeaturedProducts = async (_req: Request, res: Response): Promise<void> => {
    try {
        const result = await PRODUCTS.find({ isFeatured: true }).sort({ view: -1, createdAt: -1 });
        res.status(200).json(result);
    } catch (error) {
        const err = error as Error;
        res.status(500).json({ message: `Featured Products fetch failed: ${err.message}`, error: err.message });
    }
};

export const getTrendingProducts = async (_req: Request, res: Response): Promise<void> => {
    try {
        let result = await PRODUCTS.find({ isFeatured: true }).sort({ view: -1, createdAt: -1 }).limit(10);
        if (result.length === 0) {
            result = await PRODUCTS.find().sort({ view: -1, createdAt: -1 }).limit(10);
        }
        res.status(200).json(result);
    } catch (error) {
        const err = error as Error;
        res.status(500).json({ message: `Trending Products fetch failed: ${err.message}`, error: err.message });
    }
};

export const searchProductsByName = async (req: Request, res: Response): Promise<void> => {
    const { name } = req.query;

    if (!name || typeof name !== "string" || !name.trim()) {
        res.status(400).json({ message: "Vui lòng cung cấp từ khóa tìm kiếm hợp lệ." });
        return;
    }

    try {
        const safeRegex = escapeRegex(name.trim());
        const result = await PRODUCTS.find({
            $or: [
                { name: { $regex: safeRegex, $options: "i" } },
                { description: { $regex: safeRegex, $options: "i" } },
            ],
        }).sort({ isFeatured: -1, view: -1 });

        res.status(200).json(result);
    } catch (error) {
        const err = error as Error;
        res.status(500).json({ message: `Lỗi khi tìm kiếm sản phẩm: ${err.message}`, error: err.message });
    }
};

export const updateProduct = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        res.status(400).json({ message: "ID sản phẩm không hợp lệ.", error: "Invalid product ID." });
        return;
    }

    try {
        const updateData: Record<string, unknown> = {};
        const { name, price, oldPrice, description, quantity, inStock, isFeatured, category, color, size } = req.body;

        if (typeof name === "string" && name.trim()) updateData.name = name.trim();
        if (price !== undefined) updateData.price = Number(price);
        if (oldPrice !== undefined) updateData.oldPrice = Number(oldPrice);
        if (typeof description === "string") updateData.description = description.trim();
        if (quantity !== undefined) {
            const q = Number(quantity);
            updateData.quantity = q;
            if (inStock === undefined) updateData.inStock = q > 0;
        }
        if (inStock !== undefined) updateData.inStock = parseBoolean(inStock, true);
        if (isFeatured !== undefined) updateData.isFeatured = parseBoolean(isFeatured, false);
        if (category && mongoose.isValidObjectId(category)) updateData.category = category;
        if (typeof color === "string") updateData.color = color.trim();
        if (typeof size === "string") updateData.size = size.trim();

        const files = (req.files as Express.Multer.File[] | undefined) ?? [];
        if (files.length > 0) {
            const assetBase = buildAssetBaseUrl(req);
            updateData.images = files.map((file) => `${assetBase}${file.filename}`);
        } else if (req.body.images !== undefined) {
            updateData.images = parseBodyImages(req.body.images);
        }

        const updated = await PRODUCTS.findByIdAndUpdate(id, updateData, {
            new: true,
            runValidators: true,
        });

        if (!updated) {
            res.status(404).json({ message: "Không tìm thấy sản phẩm để cập nhật.", error: "Product not found." });
            return;
        }

        res.status(200).json({ message: "Cập nhật sản phẩm thành công!", product: updated });
    } catch (error) {
        const err = error as Error;
        res.status(500).json({ message: `Product update failed: ${err.message}`, error: err.message });
    }
};

export const deleteProduct = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        res.status(400).json({ message: "ID sản phẩm không hợp lệ.", error: "Invalid product ID." });
        return;
    }

    try {
        const deleted = await PRODUCTS.findByIdAndDelete(id);
        if (!deleted) {
            res.status(404).json({ message: "Không tìm thấy sản phẩm để xóa.", error: "Product not found." });
            return;
        }
        res.status(200).json({ message: "Xóa sản phẩm thành công!" });
    } catch (error) {
        const err = error as Error;
        res.status(500).json({ message: `Product delete failed: ${err.message}`, error: err.message });
    }
};
