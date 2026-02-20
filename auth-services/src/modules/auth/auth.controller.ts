import { authService } from "./auth.service.js";
import { Request, Response } from "express";
import { AppError, NotFoundError } from "../../errors.js";
import { RegisterDTO, LoginDTO } from "./schema.js";

export const register = async (req: Request, res: Response) => {
    try {
        const data: RegisterDTO = req.body;
        const user = await authService.registerUser(data);
        res.status(201).json({
            message: "user registered successfully",
            user: user
        });
    } catch (err) {
        console.error("[register]", err);
        if (err instanceof AppError) {
            return res.status(err.statusCode).json({ message: err.message })
        }
        return res.status(500).json({ message: "internal server error" })
    };
};

export const login = async (req: Request, res: Response) => {
    try {
        const data: LoginDTO = req.body;
        const user = await authService.loginUser(data)
        res.status(200).json({
            message: "Login successfull",
            user: user
        })

    } catch (err) {
        if (err instanceof AppError) {
            return res.status(err.statusCode).json({ message: err.message })
        }
        return res.status(500).json({ message: "internal server error" })
    }
}

export const getMe = async (req: Request, res: Response) => {
    try {
        const user = req.user;
        if (!user) {
            throw new NotFoundError("User not found in request")
        }
        res.status(200).json({
            data: user
        })
    } catch (err) {
        return res.status(500).json(err)
    }
}