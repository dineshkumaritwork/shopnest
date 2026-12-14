import { Request, Response } from "express";
import mongoose from "mongoose";
import { CATEGORIES } from "../Models/CategoryModel";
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

export const createCategory = async (req: Request, res: Response): Promise<void> => {
    try {
        const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
        if (!name) {
            res.status(400).json({ message: "Tên danh mục không được để trống.", error: "Category name is required." });
            return;
        }

        const files = (req.files as Express.Multer.File[] | undefined) ?? [];
        const assetBase = buildAssetBaseUrl(req);
        const uploadedImages = files.map((file) => `${assetBase}${file.filename}`);
        const bodyImages = parseBodyImages(req.body.images);
        const images = uploadedImages.length > 0 ? uploadedImages : bodyImages;

        const category = new CATEGORIES({
            name,
            images,
        });

        await category.save();
        res.status(201).json({
            message: "Category created successfully",
            category,
        });
    } catch (error) {
        const err = error as Error;
        res.status(500).json({
            message: `Failed to create Category: ${err.message}`,
            error: err.message,
        });
    }
};

export const getCategory = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        res.status(400).json({ message: "ID danh mục không hợp lệ.", error: "Invalid category ID." });
        return;
    }

    try {
        const result = await CATEGORIES.findById(id);
        if (!result) {
            res.status(404).json({ message: "Không tìm thấy danh mục.", error: "Category not found." });
            return;
        }
        res.status(200).json(result);
    } catch (error) {
        const err = error as Error;
        res.status(500).json({ message: `Category fetch failed: ${err.message}`, error: err.message });
    }
};

export const getAllCategories = async (_req: Request, res: Response): Promise<void> => {
    try {
        const result = await CATEGORIES.find().sort({ createdAt: 1 });
        res.status(200).json(result);
    } catch (error) {
        const err = error as Error;
        res.status(500).json({ message: `Categories fetch failed: ${err.message}`, error: err.message });
    }
};

export const updateCategory = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        res.status(400).json({ message: "ID danh mục không hợp lệ.", error: "Invalid category ID." });
        return;
    }

    const name = typeof req.body.name === "string" ? req.body.name.trim() : undefined;
    const files = (req.files as Express.Multer.File[] | undefined) ?? [];

    try {
        const updateData: { name?: string; images?: string[] } = {};
        if (name) {
            updateData.name = name;
        }

        if (files.length > 0) {
            const assetBase = buildAssetBaseUrl(req);
            updateData.images = files.map((file) => `${assetBase}${file.filename}`);
        } else if (req.body.images !== undefined) {
            updateData.images = parseBodyImages(req.body.images);
        }

        const updated = await CATEGORIES.findByIdAndUpdate(id, updateData, {
            new: true,
            runValidators: true,
        });

        if (!updated) {
            res.status(404).json({ message: "Không tìm thấy danh mục để cập nhật.", error: "Category not found." });
            return;
        }

        res.status(200).json({
            message: "Category updated successfully",
            category: updated,
        });
    } catch (error) {
        const err = error as Error;
        res.status(500).json({ message: `The category cannot be updated: ${err.message}`, error: err.message });
    }
};

export const deleteCategory = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        res.status(400).json({ message: "ID danh mục không hợp lệ.", error: "Invalid category ID." });
        return;
    }

    try {
        const deleted = await CATEGORIES.findByIdAndDelete(id);
        if (!deleted) {
            res.status(404).json({ message: "Không tìm thấy danh mục để xóa.", error: "Category not found." });
            return;
        }
        res.status(200).json({ message: "Category removed successfully" });
    } catch (error) {
        const err = error as Error;
        res.status(500).json({ message: `Category delete failed: ${err.message}`, error: err.message });
    }
};
