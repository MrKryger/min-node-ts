import {Request, Response} from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../prisma/client";
import {RegisterDto, LoginDto, JwtPayload, iUser} from "../types/auth";

const JWT_SECRET:string = process.env.JWT_SECRET || "secret";


export const register = async (req: Request<{}, {}, RegisterDto>, res: Response) => {
    const {fullName, birthDate, email, password} = req.body;
    const exists = await prisma.user.findUnique({where: {email}});
    if (exists) return res.status(400).json({error: "Email already exists"});
    const hash = await bcrypt.hash(JWT_SECRET + password, 10);
    const user: iUser = await prisma.user.create({
        data: {
            fullName,
            birthDate: new Date(birthDate),
            email,
            password: hash,
            roleId: 2,
            statusId: 1
        }
    });
    res.json({id: user.id, email: user.email});
};

export const login = async (req: Request<{}, {}, LoginDto>, res: Response) => {
    const {email, password} = req.body;
    const user:iUser | null = await prisma.user.findUnique({where: {email}});
    if (!user) return res.status(401).json({error: "Invalid credentials"});
    const valid:boolean = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({error: "Invalid credentials"});
    const payload: JwtPayload = {id: user.id, role: user.roleId};
    const token:string = jwt.sign(payload, JWT_SECRET, {expiresIn: "1h"});
    res.json({token});
};
