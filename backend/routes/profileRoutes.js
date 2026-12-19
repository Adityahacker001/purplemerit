import express from "express";

import {
    checkUsername,
    completeProfile,
    getProfile
} from "../controllers/profileController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get(
    "/check-username",
    authMiddleware,
    checkUsername
);

router.post(
    "/complete",
    authMiddleware,
    upload.single("profileImage"),
    completeProfile
);

router.get(
    "/me",
    authMiddleware,
    getProfile
);

export default router;