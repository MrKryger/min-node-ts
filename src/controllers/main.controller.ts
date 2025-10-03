import {Request, Response} from "express";
import {RegisterDto} from "../types/auth";

export const main = async (req: Request<{}, {}, RegisterDto>, res: Response) => {
    res.status(400).json({message: "Success"});
};
