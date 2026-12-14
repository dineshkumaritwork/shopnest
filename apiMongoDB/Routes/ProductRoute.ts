import express from "express";
import multer from "multer";
import path from "path";
import slugify from "slugify";
import {
    createProduct,
    deleteProduct,
    getAllProducts,
    getFeaturedProducts,
    getProductByCatID,
    getProductByID,
    getTrendingProducts,
    searchProductsByName,
    updateProduct,
} from "../Controllers/ProductControllers";

const router = express.Router();
const assetsDir = path.resolve(__dirname, "../assets");

const imagesStorage = multer.diskStorage({
    destination: (_req, _file, cb) => {
        cb(null, assetsDir);
    },
    filename: (req, file, cb) => {
        const safeName = slugify(String(req.body?.name || "product"), {
            lower: true,
            strict: true,
        }) || "product";
        const ext = path.extname(file.originalname).toLowerCase() || ".png";
        cb(null, `${safeName}-${Date.now()}${ext}`);
    },
});

const imagesUpload = multer({
    storage: imagesStorage,
    limits: { fileSize: 5 * 1024 * 1024 },
}).array("images", 10);

router.post("/createProduct", imagesUpload, createProduct);
router.get("/getProductByCatID/:CatID", getProductByCatID);
router.get("/getProductByID/:id", getProductByID);
router.get("/getAllProducts", getAllProducts);
router.get("/getFeaturedProducts", getFeaturedProducts);
router.get("/getTrendingProducts", getTrendingProducts);
router.get("/searchProductsByName", searchProductsByName);
router.put("/updateProduct/:id", imagesUpload, updateProduct);
router.delete("/deleteProduct/:id", deleteProduct);

export { router as ProductRoute };
