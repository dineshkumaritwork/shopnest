import express from "express";
import {
    cancelOrder,
    createOrder,
    getOrderById,
    getOrdersByUser,
} from "../Controllers/OrderControllers";
import { optionalAuth } from "../Middlewares/AuthMiddleware";

const router = express.Router();

router.post("/createOrder", optionalAuth, createOrder);
router.get("/user/:userId", optionalAuth, getOrdersByUser);
router.get("/:id", optionalAuth, getOrderById);
router.patch("/:id/cancel", optionalAuth, cancelOrder);

export { router as OrderRoute };
