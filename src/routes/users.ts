import { Router } from "express";
import { getUser, getUsers, blockUser } from "../controllers/users.controller";
import { authMiddleware } from "../middlewares/auth";

const router = Router();

router.get("/:id", authMiddleware(), getUser);
router.get("/", authMiddleware([1]), getUsers);
router.post("/:id/block", authMiddleware(), blockUser);

export default router;
