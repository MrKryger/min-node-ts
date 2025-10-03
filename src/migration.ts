import prisma from './prisma/client'
import { Request, Response } from "express";
import bcrypt from 'bcrypt'
import {RegisterDto} from "./types/auth";

const JWT_SECRET = process.env.JWT_SECRET || 'secret';

export const migration = async (req: Request<{}, {}, RegisterDto>, res: Response) => {
    const hash = await bcrypt.hash(JWT_SECRET + 'admin', 10)
    await prisma.role.createMany({
      data: [
        { id: 1, name: 'admin' },
        { id: 2, name: 'user' }
      ],
      skipDuplicates: true
    })
    await prisma.status.createMany({
        data: [
            {id: 1, name: 'active'},
            {id: 2, name: 'blocked'}
        ],
        skipDuplicates: true
    })
    await prisma.user.createMany({
        data: [
            {
                fullName: 'admin',
                birthDate: "2025-10-05T00:00:00Z",
                email: 'admin@mail.ru',
                password: hash,
                roleId: 1,
                statusId: 1
            },
        ],
        skipDuplicates: true
    })
    console.log('\x1b[32m%s\x1b[0m', 'Sucessfully created!')
    res.status(400).json({ message: "Success" });
}
