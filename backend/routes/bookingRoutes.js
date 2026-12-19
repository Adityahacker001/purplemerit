
import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";
import {
    undoDecline
} from "../controllers/undoDeclineController.js";
import {
    getAllBookings,
    getStats,
    getBookingDetails,
    acceptRequest,
    declineRequest,
    cancelRequest
} from "../controllers/bookingController.js";

const router = express.Router();

// Protect all booking endpoints

router.use(authMiddleware);

// Get all bookings

router.get("/", getAllBookings);

// Dashboard statistics

router.get("/stats", getStats);

// Individual booking details

router.get("/:id", getBookingDetails);

router.patch(
    "/:id/undo-decline",
    authMiddleware,
    undoDecline
);

// Accept booking request

router.patch("/:id/accept", acceptRequest);

// Decline booking request

router.patch("/:id/decline", declineRequest);

// Cancel accepted booking

router.patch("/:id/cancel", cancelRequest);

export default router;
