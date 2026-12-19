import bcrypt from "bcryptjs";

import {
    findUserByEmail,
    findUserById,
    createUser
} from "../models/userModel.js";

import generateToken from "../utils/generateToken.js";

const cookieOptions = () => ({
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/"
});

export const setAuthCookie = (res, userId) => {
    const token = generateToken(userId);

    res.cookie("token", token, {
        ...cookieOptions(),
        maxAge: 7 * 24 * 60 * 60 * 1000
    });
};

// Check existing or new email
export const checkEmail = async (req, res) => {
    try {
        const email = String(req.body.email || "")
            .trim()
            .toLowerCase();

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                message: "Invalid email address"
            });
        }

        const user = await findUserByEmail(email);

        return res.status(200).json({
            success: true,
            exists: Boolean(user)
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong"
        });
    }
};

// Register user
export const register = async (req, res) => {
    try {
        const email = String(req.body.email || "")
            .trim()
            .toLowerCase();

        const { password } = req.body;

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                message: "Invalid email address"
            });
        }

        if (
            typeof password !== "string" ||
            password.length < 8 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters and at most 72 bytes"
            });
        }

        const existingUser = await findUserByEmail(email);

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const userId = await createUser(
            email,
            passwordHash
        );

        const user = await findUserById(userId);

        setAuthCookie(res, userId);

        return res.status(201).json({
            success: true,
            message: "Account created successfully",
            user
        });

    } catch (error) {
        console.error(error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Registration failed"
        });
    }
};

// Login user
export const login = async (req, res) => {
    try {
        const email = String(req.body.email || "")
            .trim()
            .toLowerCase();

        const { password } = req.body;

        if (!email || typeof password !== "string") {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        const user = await findUserByEmail(email);

        if (!user || !user.password_hash) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Incorrect password"
            });
        }

        setAuthCookie(res, user.id);

        const safeUser = await findUserById(user.id);

        return res.status(200).json({
            success: true,
            message: "Login successful",
            user: safeUser
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Login failed"
        });
    }
};

// Get current user
export const getMe = async (req, res) => {
    return res.status(200).json({
        success: true,
        user: req.user
    });
};

// Logout
export const logout = (req, res) => {
    res.clearCookie("token", cookieOptions());

    return res.status(200).json({
        success: true,
        message: "Logout successful"
    });
};