import express from "express";
import rateLimit from "express-rate-limit";
import {
    sendPhoneOTP,
    verifyPhoneOTP
} from "../controllers/phoneAuthController.js";

// Authentication controllers
import {
    checkEmail,
    register,
    login,
    logout,
    getMe
} from "../controllers/authController.js";

// Password recovery controllers
import {
    forgotPassword,
    resetPassword
} from "../controllers/passwordResetController.js";

// Authentication middleware
import authMiddleware from "../middleware/authMiddleware.js";

// Initialize router
const router = express.Router();
const otpLimiter = rateLimit({
    windowMs: 10 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many OTP requests. Try again later."
    }
});

const verifyOtpLimiter = rateLimit({
    windowMs: 10 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many verification attempts. Try again later."
    }
});

// Authentication rate limiter
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many requests. Try again later."
    }
});

// Password recovery rate limiter
const resetLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many password reset requests. Try again later."
    }
});

// ==============================
// Authentication Routes
// ==============================

router.post("/check-email", authLimiter, checkEmail);

router.post("/register", authLimiter, register);

router.post("/login", authLimiter, login);

router.post("/logout", logout);
// ==============================

// Phone Authentication Routes
router.post(
    "/send-otp",
    otpLimiter,
    sendPhoneOTP
);

router.post(
    "/verify-otp",
    verifyOtpLimiter,
    verifyPhoneOTP
);

// ==============================
// Password Recovery Routes
// ==============================

router.post(
    "/forgot-password",
    resetLimiter,
    forgotPassword
);

router.post(
    "/reset-password",
    resetLimiter,
    resetPassword
);

// ==============================
// Protected Routes
// ==============================

router.get("/me", authMiddleware, getMe);

export default router;