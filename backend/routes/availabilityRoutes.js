import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";

import {
    getUserAvailability,
    updateUserAvailability
} from "../controllers/availabilityController.js";

const router = express.Router();

router.get(
    "/",
    authMiddleware,
    getUserAvailability
);

router.put(
    "/",
    authMiddleware,
    updateUserAvailability
);

export default router;