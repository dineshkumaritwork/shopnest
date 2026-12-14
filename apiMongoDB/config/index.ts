import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(__dirname, "../.env") });

export const PORT = Number(process.env.PORT) || 9000;
export const MONGO_URI = (process.env.MONGO_URI || "").trim();
export const USE_MEMORY_DB =
    process.env.USE_MEMORY_DB === "true" || MONGO_URI.length === 0;
export const AUTO_SEED = process.env.AUTO_SEED !== "false";
export const BASE_URL = (
    process.env.BASE_URL || `http://localhost:${PORT}`
).replace(/\/+$/, "");
export const JWT_SECRET =
    process.env.JWT_SECRET || "ecommerce-dev-jwt-secret-change-in-prod";
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";
