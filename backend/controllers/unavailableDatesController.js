import {
    getUnavailableDates,
    addUnavailableDate,
    deleteUnavailableDate
} from "../models/unavailableDatesModel.js";

const isValidDate = (value) => {

    if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        return false;
    }

    const date = new Date(`${value}T00:00:00Z`);

    return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
    );
};

// GET unavailable dates

export const getDates = async (req, res) => {

    try {

        const dates = await getUnavailableDates(req.user.id);

        return res.status(200).json({
            success: true,
            data: dates
        });

    } catch (error) {

        console.error("Get unavailable dates:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch unavailable dates."
        });

    }
};

// POST unavailable dates

export const addDates = async (req, res) => {

    try {

        const {
            startDate,
            endDate,
            reason = ""
        } = req.body;

        if (!isValidDate(startDate) || !isValidDate(endDate)) {

            return res.status(400).json({
                success: false,
                message: "Please select valid dates."
            });

        }

        if (endDate < startDate) {

            return res.status(400).json({
                success: false,
                message: "End date cannot be before start date."
            });

        }

        if (
            typeof reason !== "string" ||
            reason.trim().length > 255
        ) {

            return res.status(400).json({
                success: false,
                message: "Reason must be under 256 characters."
            });

        }

        const data = await addUnavailableDate(
            req.user.id,
            startDate,
            endDate,
            reason.trim()
        );

        return res.status(201).json({
            success: true,
            message: "Unavailable days added successfully.",
            data
        });

    } catch (error) {

        console.error("Add unavailable dates:", error);

        return res.status(error.status === 409 ? 409 : 500).json({
            success: false,
            message: error.status === 409
                ? error.message
                : "Unable to add unavailable days."
        });

    }
};

// DELETE unavailable dates

export const removeDates = async (req, res) => {

    try {

        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0) {

            return res.status(400).json({
                success: false,
                message: "Invalid date ID."
            });

        }

        const deleted = await deleteUnavailableDate(
            req.user.id,
            id
        );

        if (!deleted) {

            return res.status(404).json({
                success: false,
                message: "Unavailable dates not found."
            });

        }

        return res.status(200).json({
            success: true,
            message: "Unavailable days removed successfully."
        });

    } catch (error) {

        console.error("Remove unavailable dates:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to remove unavailable days."
        });

    }
};