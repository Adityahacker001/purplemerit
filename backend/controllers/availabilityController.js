import {
    DAYS,
    getAvailability,
    saveAvailability
} from "../models/availabilityModel.js";
import { seedDemoBookings } from "../services/demoBookingService.js";

const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

const toMinutes = (time) => {

    const [hours, minutes] = time.split(":").map(Number);

    return hours * 60 + minutes;
};

export const getUserAvailability = async (req, res) => {

    try {

        const userId = req.user.id;

        const data = await getAvailability(userId);

        return res.status(200).json({
            success: true,
            data
        });

    } catch (error) {

        console.error("Get availability error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch availability."
        });

    }
};

export const updateUserAvailability = async (req, res) => {

    try {

        const userId = req.user.id;

        const { schedule, settings } = req.body;

        if (!Array.isArray(schedule) || schedule.length !== 7) {

            return res.status(400).json({
                success: false,
                message: "A complete seven-day schedule is required."
            });

        }

        const uniqueDays = new Set();

        for (const day of schedule) {

            if (
                !day ||
                !DAYS.includes(day.day) ||
                uniqueDays.has(day.day)
            ) {

                return res.status(400).json({
                    success: false,
                    message: "Invalid or duplicate day."
                });

            }

            uniqueDays.add(day.day);

            if (
                typeof day.isAvailable !== "boolean" ||
                !Array.isArray(day.slots) ||
                day.slots.length > 24
            ) {

                return res.status(400).json({
                    success: false,
                    message: `Invalid schedule for ${day.day}.`
                });

            }

            if (!day.isAvailable) continue;

            if (day.slots.length === 0) {

                return res.status(400).json({
                    success: false,
                    message: `Add at least one time slot for ${day.day}.`
                });

            }

            const validatedSlots = [];

            for (const slot of day.slots) {

                if (
                    !slot ||
                    typeof slot.startTime !== "string" ||
                    typeof slot.endTime !== "string" ||
                    !timeRegex.test(slot.startTime) ||
                    !timeRegex.test(slot.endTime)
                ) {

                    return res.status(400).json({
                        success: false,
                        message: `Invalid time format for ${day.day}.`
                    });

                }

                const start = toMinutes(slot.startTime);
                const end = toMinutes(slot.endTime);

                if (start >= end) {

                    return res.status(400).json({
                        success: false,
                        message: `End time must be after start time on ${day.day}.`
                    });

                }

                validatedSlots.push({ start, end });

            }

            // Check overlapping time slots.

            validatedSlots.sort(
                (a, b) => a.start - b.start
            );

            for (let i = 1; i < validatedSlots.length; i++) {

                if (
                    validatedSlots[i].start <
                    validatedSlots[i - 1].end
                ) {

                    return res.status(400).json({
                        success: false,
                        message: `Time slots overlap on ${day.day}.`
                    });

                }

            }
        }

        // Validate booking settings.

        if (!settings || typeof settings !== "object") {

            return res.status(400).json({
                success: false,
                message: "Booking settings are required."
            });

        }

        const {
            timezone,
            break_between_calls,
            minimum_notice_hours,
            booking_window_days
        } = settings;

        if (
            typeof timezone !== "string" ||
            !timezone.trim() ||
            timezone.length > 100
        ) {

            return res.status(400).json({
                success: false,
                message: "Invalid timezone."
            });

        }

        try {

            new Intl.DateTimeFormat("en-US", {
                timeZone: timezone
            });

        } catch {

            return res.status(400).json({
                success: false,
                message: "Unsupported timezone."
            });

        }

        if (![0, 5, 10, 15, 30, 60].includes(break_between_calls)) {

            return res.status(400).json({
                success: false,
                message: "Invalid break duration."
            });

        }

        if (![1, 2, 4, 12, 24, 48, 72].includes(minimum_notice_hours)) {

            return res.status(400).json({
                success: false,
                message: "Invalid booking notice."
            });

        }

        if (![7, 14, 30, 60, 90].includes(booking_window_days)) {

            return res.status(400).json({
                success: false,
                message: "Invalid booking window."
            });

        }

        await saveAvailability(
            userId,
            schedule,
            settings
        );try {
    await seedDemoBookings(userId);
} catch (seedError) {
    console.error(
        "Demo initialization failed:",
        seedError
    );
}

        return res.status(200).json({
            success: true,
            message: "Availability saved successfully."
        });

    } catch (error) {

        console.error("Save availability error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to save availability."
        });

    }
};