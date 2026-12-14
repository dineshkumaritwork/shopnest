import { Request, Response, NextFunction } from "express";
import jwt, { SignOptions } from "jsonwebtoken";
import { JWT_SECRET, JWT_EXPIRES_IN } from "../config";

export interface JwtUserPayload {
    userId: string;
    email: string;
}

export interface AuthenticatedRequest extends Request {
    authUser?: JwtUserPayload;
}

export const signAuthToken = (payload: JwtUserPayload): string => {
    const options: SignOptions = {
        expiresIn: JWT_EXPIRES_IN as SignOptions["expiresIn"],
    };
    return jwt.sign(payload, JWT_SECRET, options);
};

export const authenticateToken = (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
): void => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        res.status(401).json({
            error: "Yêu cầu đăng nhập (thiếu token xác thực).",
            message: "Authentication token is required.",
        });
        return;
    }

    const token = authHeader.slice(7).trim();
    try {
        const decoded = jwt.verify(token, JWT_SECRET) as JwtUserPayload;
        req.authUser = decoded;
        next();
    } catch {
        res.status(401).json({
            error: "Phiên đăng nhập không hợp lệ hoặc đã hết hạn.",
            message: "Invalid or expired authentication token.",
        });
    }
};

export const optionalAuth = (
    req: AuthenticatedRequest,
    _res: Response,
    next: NextFunction
): void => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
        const token = authHeader.slice(7).trim();
        try {
            req.authUser = jwt.verify(token, JWT_SECRET) as JwtUserPayload;
        } catch {
            // Ignore invalid optional token
        }
    }
    next();
};
