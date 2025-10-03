import {Request, Response} from "express";
import prisma from "../prisma/client";
import {iUser} from "../types/auth";

export const getUser = async (req: Request, res: Response) => {
    const userId:number = Number(req.params.id);
    const current = (req as any).user;
    if (current.role !== 1 && current.id !== userId) {
        return res.status(403).json({error: "Forbidden"});
    }
    const user:iUser | null = await prisma.user.findUnique({
        where: {id: userId}, select: {
            id: true,
            birthDate: true,
            fullName: true,
            email: true
        }
    });
    if (!user) return res.status(404).json({error: "Not found"});

    res.json(user);
};

export const getUsers = async (req: Request, res: Response) => {
    const users = await prisma.user.findMany({
        select: {
            id: true,
            fullName: true,
            email: true
        }
    });
    res.json(users);
};

export const blockUser = async (req: Request, res: Response) => {
    const userId:number = Number(req.params.id);
    const current = (req as any).user;

    if (current.role !== 1 && current.id !== userId) {
        return res.status(403).json({error: "Forbidden"});
    }

    const user:iUser = await prisma.user.update({
        where: {id: userId},
        data: {statusId: 2}   // inactive
    });

    res.json({message: "User blocked", user});
};
