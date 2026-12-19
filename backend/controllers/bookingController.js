
import * as bookingModel from "../models/bookingModel.js";
import { seedDemoBookings } from "../services/demoBookingService.js";

// Validate booking ID

const getBookingId = (req) => {
    const id = Number(req.params.id);

    return Number.isSafeInteger(id) && id > 0
        ? id
        : null;
};

// GET /api/bookings

export const getAllBookings = async (req, res) => {
    try {

        const userId = req.user.id;

        await seedDemoBookings(userId);

        const bookings =
            await bookingModel.getBookings(userId);

        const requests = bookings.filter(
            booking => booking.status === "pending"
        );

        const upcoming = bookings.filter(
            booking => booking.status === "accepted"
        );

        const history = bookings.filter(
            booking => [
                "completed",
                "cancelled",
                "declined",
                "expired"
            ].includes(booking.status)
        );

        return res.status(200).json({
            success: true,
            data: {
                bookings,
                requests,
                upcoming,
                history
            }
        });

    } catch (error) {

        console.error("Get bookings error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch bookings."
        });
    }
};

// GET /api/bookings/stats

export const getStats = async (req, res) => {
    try {

        const userId = req.user.id;

        await seedDemoBookings(userId);

        const stats =
            await bookingModel.getBookingStats(userId);

        return res.status(200).json({
            success: true,
            data: stats
        });

    } catch (error) {

        console.error("Booking stats error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch booking statistics."
        });
    }
};

// GET /api/bookings/:id

export const getBookingDetails = async (req, res) => {
    try {
        const bookingId = getBookingId(req);

        if (!bookingId) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID."
            });
        }

        const booking = await bookingModel.getBookingById(
            bookingId,
            req.user.id
        );

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found."
            });
        }

        return res.status(200).json({
            success: true,
            data: booking
        });

    } catch (error) {
        console.error("Booking details error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch booking details."
        });
    }
};

// Shared booking status update handler

const updateBookingStatus = async (req, res, action) => {
    try {
        const bookingId = getBookingId(req);
        const userId = req.user.id;

        if (!bookingId) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID."
            });
        }

        const reason = req.body?.reason ?? "";

        if (
            typeof reason !== "string" ||
            reason.length > 1000
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid cancellation reason."
            });
        }

        const booking = await bookingModel.getBookingById(
            bookingId,
            userId
        );

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found."
            });
        }

        let updated;
        let message;

        switch (action) {
            case "accept":
                updated = await bookingModel.acceptBooking(
                    bookingId,
                    userId
                );

                message = "Booking accepted successfully.";
                break;

            case "decline":
                updated = await bookingModel.declineBooking(
                    bookingId,
                    userId,
                    reason.trim()
                );

                message = "Booking declined successfully.";
                break;

            case "cancel":
                updated = await bookingModel.cancelBooking(
                    bookingId,
                    userId,
                    reason.trim()
                );

                message = "Booking cancelled successfully.";
                break;

            default:
                return res.status(400).json({
                    success: false,
                    message: "Invalid booking action."
                });
        }

        if (!updated) {
            return res.status(409).json({
                success: false,
                message: `Cannot ${action} this booking in its current status.`
            });
        }

        const updatedBooking =
            await bookingModel.getBookingById(
                bookingId,
                userId
            );

        return res.status(200).json({
            success: true,
            message,
            data: updatedBooking
        });

    } catch (error) {
        console.error(`Booking ${action} error:`, error);

        return res.status(500).json({
            success: false,
            message: `Unable to ${action} booking.`
        });
    }
};

// PATCH /api/bookings/:id/accept

export const acceptRequest = (req, res) => {
    return updateBookingStatus(req, res, "accept");
};

// PATCH /api/bookings/:id/decline

export const declineRequest = (req, res) => {
    return updateBookingStatus(req, res, "decline");
};

// PATCH /api/bookings/:id/cancel

export const cancelRequest = (req, res) => {
    return updateBookingStatus(req, res, "cancel");
};
