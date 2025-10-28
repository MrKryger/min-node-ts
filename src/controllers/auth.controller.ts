import {Request, Response} from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../prisma/client";
import {RegisterDto, LoginDto, JwtPayload, iUser} from "../types/auth";

const JWT_SECRET: string = process.env.JWT_SECRET ?? "secret";

const sendError = (res: Response, status: number, message: string) => {
    return res.status(status).json({error: message});
};

export const register = async (
    req: Request<{}, {}, RegisterDto>,
    res: Response
): Promise<Response> => {
    try {
        const {fullName, birthDate, email, password} = req.body;
        if (!fullName || !birthDate || !email || !password) {
            return sendError(res, 400, "All fields are required");
        }
        const exists = await prisma.user.findUnique({where: {email}});
        if (exists) {
            return sendError(res, 400, "Email already exists");
        }
        const hash = await bcrypt.hash(password + JWT_SECRET, 10);
        const user: iUser = await prisma.user.create({
            data: {
                fullName,
                birthDate: new Date(birthDate),
                email,
                password: hash,
                roleId: 2,
                statusId: 1,
            },
        });
        return res.status(201).json({
            id: user.id,
            email: user.email,
            message: "Registration successful",
        });
    } catch (err) {
        console.error("Register error:", err);
        return sendError(res, 500, "Internal server error");
    }
};

export const login = async (
    req: Request<{}, {}, LoginDto>,
    res: Response
): Promise<Response> => {
    try {
        const {email, password} = req.body;

        if (!email || !password) {
            return sendError(res, 400, "Email and password are required");
        }
        const user: iUser | null = await prisma.user.findUnique({where: {email}});
        if (!user) {
            return sendError(res, 401, "Invalid credentials");
        }
        const isValid: boolean = await bcrypt.compare(password + JWT_SECRET, String(user.password));
        if (!isValid) {
            return sendError(res, 401, "Invalid credentials");
        }

        const payload: JwtPayload = {
            id: user.id,
            role: Number(user.roleId),
        };

        const token: string = jwt.sign(payload, JWT_SECRET, {expiresIn: "1h"});

        return res.json({
            token,
            user: {
                id: user.id,
                email: user.email,
                fullName: user.fullName,
            },
        });
    } catch (err) {
        console.error("Login error:", err);
        return sendError(res, 500, "Internal server error");
    }
};
