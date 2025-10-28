import { Request, Response } from "express";
import prisma from "../prisma/client";
import { iUser } from "../types/auth";


interface AuthRequest extends Request {
    user?: {
        id: number;
        role: number;
    };
}

const sendError = (res: Response, status: number, message: string) => {
    return res.status(status).json({ error: message });
};

export const getUser = async (req: AuthRequest, res: Response): Promise<Response> => {
    try {
        const userId: number = Number(req.params.id);
        if (Number.isNaN(userId)) {
            return sendError(res, 400, "Invalid user id");
        }
        if (!req.user) {
            return sendError(res, 401, "Unauthorized");
        }
        const { id: currentId, role: currentRole } = req.user;
        if (currentRole !== 1 && currentId !== userId) {
            return sendError(res, 403, "Forbidden");
        }
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                birthDate: true,
                fullName: true,
                email: true,
                statusId: true,
            },
        });
        if (!user) {
            return sendError(res, 404, "Not found");
        }
        return res.json(user);
    } catch (err) {
        return sendError(res, 500, "Internal server error");
    }
};

// --- GET /users -------------------------------------
export const getUsers = async (req: AuthRequest,
    res: Response): Promise<Response> => {
    try {
        if (!req.user) {
            return sendError(res, 401, "Unauthorized");
        }
        if (req.user.role !== 1) {
            return sendError(res, 403, "Forbidden");
        }
        const users = await prisma.user.findMany({
            take: 100,
            skip: 0,
            select: {
                id: true,
                fullName: true,
                email: true,
                statusId: true,
            },
        });

        return res.json(users);
    } catch (err) {
        return sendError(res, 500, "Internal server error");
    }
};

export const blockUser = async (
    req: AuthRequest, res: Response): Promise<Response> => {
    try {
        const userId: number = Number(req.params.id);
        if (Number.isNaN(userId)) {
            return sendError(res, 400, "Invalid user id");
        }
        if (!req.user) {
            return sendError(res, 401, "Unauthorized");
        }
        const { id: currentId, role: currentRole } = req.user;

        if (currentRole !== 1 && currentId !== userId) {
            return sendError(res, 403, "Forbidden");
        }
        const exists: iUser | null = await prisma.user.findUnique({
            where: { id: userId },
        });

        if (!exists) {
            return sendError(res, 404, "User not found");
        }
        const updated: iUser = await prisma.user.update({
            where: { id: userId },
            data: { statusId: 2 },
        });

        return res.json({
            message: "User blocked",
            user: {
                id: updated.id,
                email: updated.email,
                fullName: updated.fullName,
                statusId: updated.statusId,
            },
        });
    } catch (err) {
        return sendError(res, 500, "Internal server error");
    }
};
