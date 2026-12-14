import express from "express";
import multer from "multer";
import path from "path";
import slugify from "slugify";
import {
    createCategory,
    deleteCategory,
    getAllCategories,
    getCategory,
    updateCategory,
} from "../Controllers/CategoryControllers";

const router = express.Router();
const assetsDir = path.resolve(__dirname, "../assets");

const imagesStorage = multer.diskStorage({
    destination: (_req, _file, cb) => {
        cb(null, assetsDir);
    },
    filename: (req, file, cb) => {
        const safeName = slugify(String(req.body?.name || "category"), {
            lower: true,
            strict: true,
        }) || "category";
        const ext = path.extname(file.originalname).toLowerCase() || ".png";
        cb(null, `${safeName}-${Date.now()}${ext}`);
    },
});

const imagesUpload = multer({
    storage: imagesStorage,
    limits: { fileSize: 5 * 1024 * 1024 },
}).array("images", 10);

router.post("/createCategory", imagesUpload, createCategory);
router.get("/getCategory/:id", getCategory);
router.get("/getAllCategories", getAllCategories);
router.put("/updateCategory/:id", imagesUpload, updateCategory);
router.delete("/deleteCategory/:id", deleteCategory);

export { router as CategoryRoute };
