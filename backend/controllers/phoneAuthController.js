import { randomUUID } from "node:crypto";

import {
    sendOTP,
    verifyOTP
} from "../services/smsService.js";

import {
    findUserByPhone,
    findUserById,
    createPhoneUser,
    verifyPhoneUser
} from "../models/userModel.js";

import { setAuthCookie } from "./authController.js";

// Normalize mobile number
const normalizePhone = (value) => {
    let phone = String(value || "")
        .trim()
        .replace(/[\s-]/g, "");

    if (/^[6-9]\d{9}$/.test(phone)) {
        phone = "+91" + phone;
    } else if (/^91[6-9]\d{9}$/.test(phone)) {
        phone = "+" + phone;
    }

    if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
        return null;
    }

    return phone;
};

// =================================
// Send OTP
// =================================

export const sendPhoneOTP = async (req, res) => {
    try {
        const phone = normalizePhone(req.body.phone);

        if (!phone) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid mobile number."
            });
        }

        console.log("[SEND OTP] Request received");

        const verification = await sendOTP(phone);

        console.log("[SEND OTP] Status:", verification.status);

        return res.status(200).json({
            success: true,
            message: "Verification code sent successfully.",
            status: verification.status
        });

    } catch (error) {
        console.error("[SEND OTP] Error:", {
            code: error.code,
            status: error.status
        });

        if (error.code === 21608) {
            return res.status(403).json({
                success: false,
                message: "This number is not an approved trial tester."
            });
        }

        if (error.code === 60203 || error.status === 429) {
            return res.status(429).json({
                success: false,
                message: "Too many attempts. Try again later."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to send verification code."
        });
    }
};

// =================================
// Verify OTP and Login/Register
// =================================

export const verifyPhoneOTP = async (req, res) => {

    const requestId = randomUUID().slice(0, 8);
    const log = (...args) => {
        console.log(`[VERIFY ${requestId}]`, ...args);
    };

    res.setHeader("X-Request-ID", requestId);
    res.setHeader("Cache-Control", "no-store");

    let stage = "validation";

    try {
        log("Step 1: Verification request received");

        const phone = normalizePhone(req.body.phone);
        const code = String(req.body.code || "").trim();

        // Validate phone number
        if (!phone) {
            return res.status(400).json({
                success: false,
                message: "Invalid mobile number.",
                requestId
            });
        }

        // Validate OTP
        if (!/^\d{6}$/.test(code)) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid six-digit code.",
                requestId
            });
        }

        log("Step 2: Input validation successful");

        // Verify OTP with Twilio
        stage = "twilio_verification";

        const verified = await verifyOTP(phone, code);

        log("Step 3: Twilio verification result:", verified);

        if (verified !== true) {
            return res.status(401).json({
                success: false,
                message: "Incorrect verification code.",
                requestId
            });
        }

        // Find existing user
        stage = "find_user";

        let user = await findUserByPhone(phone);
        let isNewUser = false;

        log("Step 4: Existing user ID:", user?.id || "Not found");

        // Register new mobile user
        if (!user) {
            stage = "create_user";

            log("Step 5: Creating new mobile user");

            try {
                const userId = await createPhoneUser(phone);

                log("New user created with ID:", userId);

                user = await findUserById(userId);
                isNewUser = true;

            } catch (error) {
                if (error.code !== "ER_DUP_ENTRY") {
                    throw error;
                }

                user = await findUserByPhone(phone);

                if (!user) {
                    throw error;
                }
            }
        } else {
            log("Step 5: Existing user found");
        }

        if (!user || !user.id) {
            throw new Error("User record could not be retrieved");
        }

        // Mark user as verified
        stage = "update_user";

        if (!user.is_verified) {
            await verifyPhoneUser(user.id);
        }

        log("Step 6: User verification status updated");

        // Fetch safe user details
        stage = "fetch_user";

        const safeUser = await findUserById(user.id);

        if (!safeUser) {
            throw new Error("Unable to fetch authenticated user");
        }

        log("Step 7: User details fetched:", safeUser.id);

        // Generate JWT cookie
        stage = "jwt_cookie";

        setAuthCookie(res, user.id);

        log("Step 8: JWT cookie generated");

        // Prepare final response
        stage = "response";

        const response = {
            success: true,
            message: isNewUser
                ? "Account created successfully"
                : "Login successful",
            isNewUser,
            user: safeUser,
            requestId
        };

        const statusCode = isNewUser ? 201 : 200;

        log("Step 9: Sending response", {
            statusCode,
            success: response.success,
            userId: safeUser.id
        });

        return res.status(statusCode).json(response);

    } catch (error) {

        console.error(`[VERIFY ${requestId}] ERROR:`, {
            stage,
            code: error.code,
            status: error.status
        });

        // Handle Twilio-specific errors
        if (stage === "twilio_verification") {

            if (error.code === 20404) {
                return res.status(400).json({
                    success: false,
                    message: "Code expired or already used. Request a new code.",
                    requestId
                });
            }

            if (error.code === 60202 || error.status === 429) {
                return res.status(429).json({
                    success: false,
                    message: "Too many verification attempts.",
                    requestId
                });
            }

            if (error.code === 60200) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid verification details.",
                    requestId
                });
            }
        }

        return res.status(500).json({
            success: false,
            message: "Mobile authentication failed.",
            requestId
        });
    }
};