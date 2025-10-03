import { Router } from "express";
import { register, login } from "../controllers/auth.controller";
import { main } from "../controllers/main.controller";

const router = Router();

router.post("/", main);
router.post("/register", register);
router.post("/login", login);

export default router;
