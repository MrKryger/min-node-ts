import express from "express";
import dotenv from "dotenv";
import rateLimit from "express-rate-limit";
import authRoutes from "./routes/auth";
import userRoutes from "./routes/users";
import {migration} from "./migration";
dotenv.config();


const limiter = rateLimit({
    windowMs: 60 * 1000,
    max: 100,
    message: "Too many requests"
});

const app = express();
app.use(limiter);
app.use(express.json());
app.use("/auth", authRoutes);
app.use("/users", userRoutes);
app.use("/migration", migration);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
