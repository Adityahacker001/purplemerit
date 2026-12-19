import db from "../config/db.js";

export const DAYS = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday"
];

const defaultSchedule = [
    {
        day: "Monday",
        isAvailable: true,
        slots: [
            { startTime: "10:00", endTime: "13:00" },
            { startTime: "15:00", endTime: "18:00" }
        ]
    },
    {
        day: "Tuesday",
        isAvailable: true,
        slots: [
            { startTime: "10:00", endTime: "13:00" },
            { startTime: "14:00", endTime: "18:00" }
        ]
    },
    {
        day: "Wednesday",
        isAvailable: true,
        slots: [
            { startTime: "10:00", endTime: "18:00" }
        ]
    },
    {
        day: "Thursday",
        isAvailable: true,
        slots: [
            { startTime: "11:00", endTime: "13:00" },
            { startTime: "14:00", endTime: "18:00" }
        ]
    },
    {
        day: "Friday",
        isAvailable: true,
        slots: [
            { startTime: "10:00", endTime: "16:00" }
        ]
    },
    {
        day: "Saturday",
        isAvailable: true,
        slots: [
            { startTime: "11:00", endTime: "14:00" }
        ]
    },
    {
        day: "Sunday",
        isAvailable: false,
        slots: []
    }
];

export const getAvailability = async (userId) => {

    const [availability] = await db.query(
        `SELECT id, day_of_week, is_available
         FROM weekly_availability
         WHERE user_id = ?`,
        [userId]
    );

    const [slots] = await db.query(
        `SELECT
            s.id,
            s.availability_id,
            TIME_FORMAT(s.start_time, '%H:%i') AS start_time,
            TIME_FORMAT(s.end_time, '%H:%i') AS end_time
         FROM availability_slots s
         INNER JOIN weekly_availability a
            ON s.availability_id = a.id
         WHERE a.user_id = ?
         ORDER BY s.start_time`,
        [userId]
    );

    const [settings] = await db.query(
        `SELECT
            timezone,
            break_between_calls,
            minimum_notice_hours,
            booking_window_days,
            is_availability_configured
         FROM booking_settings
         WHERE user_id = ?`,
        [userId]
    );

    const schedule = availability.length === 0

        ? defaultSchedule

        : DAYS.map((day) => {

            const row = availability.find(
                (item) => item.day_of_week === day
            );

            return {
                day,

                isAvailable: Boolean(row?.is_available),

                slots: row
                    ? slots
                        .filter(
                            (slot) =>
                                slot.availability_id === row.id
                        )
                        .map((slot) => ({
                            startTime: slot.start_time,
                            endTime: slot.end_time
                        }))
                    : []
            };
        });

    return {

        schedule,

        settings: settings[0] || {
            timezone: "Asia/Kolkata",
            break_between_calls: 15,
            minimum_notice_hours: 24,
            booking_window_days: 30,
            is_availability_configured: false
        }
    };
};

export const saveAvailability = async (
    userId,
    schedule,
    settings
) => {

    const connection = await db.getConnection();

    try {

        await connection.beginTransaction();

        // Remove previous schedule.
        // Related time slots are deleted through ON DELETE CASCADE.

        await connection.query(
            `DELETE FROM weekly_availability
             WHERE user_id = ?`,
            [userId]
        );

        // Save all seven days.

        for (const day of schedule) {

            const [result] = await connection.query(
                `INSERT INTO weekly_availability
                 (user_id, day_of_week, is_available)
                 VALUES (?, ?, ?)`,
                [
                    userId,
                    day.day,
                    day.isAvailable
                ]
            );

            const availabilityId = result.insertId;

            if (day.isAvailable) {

                for (const slot of day.slots) {

                    await connection.query(
                        `INSERT INTO availability_slots
                         (availability_id, start_time, end_time)
                         VALUES (?, ?, ?)`,
                        [
                            availabilityId,
                            slot.startTime,
                            slot.endTime
                        ]
                    );
                }
            }
        }

        // Insert or update booking settings.

        await connection.query(
            `INSERT INTO booking_settings (
                user_id,
                timezone,
                break_between_calls,
                minimum_notice_hours,
                booking_window_days,
                is_availability_configured
            )
            VALUES (?, ?, ?, ?, ?, TRUE)

            ON DUPLICATE KEY UPDATE
                timezone = ?,
                break_between_calls = ?,
                minimum_notice_hours = ?,
                booking_window_days = ?,
                is_availability_configured = TRUE`,

            [
                userId,
                settings.timezone,
                settings.break_between_calls,
                settings.minimum_notice_hours,
                settings.booking_window_days,

                settings.timezone,
                settings.break_between_calls,
                settings.minimum_notice_hours,
                settings.booking_window_days
            ]
        );

        await connection.commit();

        return true;

    } catch (error) {

        await connection.rollback();

        throw error;

    } finally {

        connection.release();

    }
};  