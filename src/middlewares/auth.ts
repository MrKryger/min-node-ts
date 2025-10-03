import {Request, Response, NextFunction} from "express";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "secret";

export const authMiddleware = (roles?: number[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const authHeader = req.headers.authorization;
        if (!authHeader) return res.status(401).json({error: "No token"});

        try {
            const payload = jwt.verify(authHeader, JWT_SECRET) as { id: number; role: number };
            (req as any).user = payload;
            if (roles && !roles.includes(payload.role)) {
                return res.status(403).json({error: "Forbidden"});
            }
            next();
        } catch {
            return res.status(401).json({error: "Invalid token"});
        }
    };
};
