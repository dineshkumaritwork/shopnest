import express, { Application, NextFunction, Request, Response } from "express";
import cors from "cors";
import path from "path";
import mongoose from "mongoose";
import { CategoryRoute, OrderRoute, ProductRoute, UserRoute } from "../Routes";
import { isUsingMemoryDb } from "./Database";

export default async (app: Application): Promise<Application> => {
    app.use(cors());
    app.use(express.json({ limit: "10mb" }));
    app.use(express.urlencoded({ extended: true }));
    app.use("/assets", express.static(path.resolve(__dirname, "../assets")));

    app.get("/health", (_req: Request, res: Response) => {
        res.status(200).json({
            status: "ok",
            database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
            mode: isUsingMemoryDb() ? "in-memory" : "external",
            timestamp: new Date().toISOString(),
        });
    });

    app.use("/category", CategoryRoute);
    app.use("/product", ProductRoute);
    app.use("/user", UserRoute);
    app.use("/order", OrderRoute);

    app.use((_req: Request, res: Response) => {
        res.status(404).json({
            error: "Endpoint không tồn tại.",
            message: "Route not found.",
        });
    });

    app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
        console.error("[API Error]:", err.message);
        res.status(500).json({
            error: err.message || "Lỗi hệ thống nội bộ.",
            message: err.message || "Internal server error.",
        });
    });

    return app;
};
