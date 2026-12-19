
import db from "../config/db.js";

const demoBookings = [
    {
        name: "Priya Sharma",
        email: "priya@example.com",
        type: "video",
        days: 1,
        start: "16:00:00",
        end: "16:30:00",
        duration: 30,
        amount: 1500,
        status: "pending",
        purpose: "Brand collaboration"
    },
    {
        name: "Rohan Mehta",
        email: "rohan@example.com",
        type: "audio",
        days: 2,
        start: "11:00:00",
        end: "11:15:00",
        duration: 15,
        amount: 800,
        status: "pending",
        purpose: "Content strategy"
    },
    {
        name: "Kabir Singh",
        email: "kabir@example.com",
        type: "video",
        days: 3,
        start: "14:00:00",
        end: "14:30:00",
        duration: 30,
        amount: 1500,
        status: "accepted",
        purpose: "Creator consultation"
    },
    {
        name: "Ananya Rao",
        email: "ananya@example.com",
        type: "audio",
        days: 4,
        start: "18:00:00",
        end: "18:15:00",
        duration: 15,
        amount: 800,
        status: "accepted",
        purpose: "Content planning"
    },
    {
        name: "Meera Iyer",
        email: "meera@example.com",
        type: "video",
        days: 5,
        start: "12:00:00",
        end: "12:30:00",
        duration: 30,
        amount: 1500,
        status: "accepted",
        purpose: "Social media consultation"
    }
];

export const seedDemoBookings = async (userId) => {

    if (process.env.DEMO_MODE !== "true") {
        return false;
    }

    const connection = await db.getConnection();

    try {

        await connection.beginTransaction();

        // Lock settings to prevent duplicate initialization.

        const [settings] = await connection.query(
            `SELECT
                is_availability_configured,
                demo_bookings_seeded
             FROM booking_settings
             WHERE user_id = ?
             FOR UPDATE`,
            [userId]
        );

        // Only initialize configured accounts.

        if (
            settings.length === 0 ||
            Number(settings[0].is_availability_configured) !== 1 ||
            Number(settings[0].demo_bookings_seeded) === 1
        ) {

            await connection.commit();

            return false;
        }

        // Preserve existing bookings.

        const [existing] = await connection.query(
            `SELECT COUNT(*) AS total
             FROM bookings
             WHERE user_id = ?`,
            [userId]
        );

        if (Number(existing[0].total) === 0) {

            for (const booking of demoBookings) {

                await connection.query(
                    `INSERT INTO bookings (
                        user_id,
                        customer_name,
                        customer_email,
                        call_type,
                        booking_date,
                        start_time,
                        end_time,
                        duration_minutes,
                        amount,
                        currency,
                        status,
                        payment_status,
                        purpose,
                        description
                    )
                    VALUES (
                        ?, ?, ?, ?,
                        DATE_ADD(CURDATE(), INTERVAL ? DAY),
                        ?, ?, ?, ?, ?, ?, ?, ?, ?
                    )`,
                    [
                        userId,
                        booking.name,
                        booking.email,
                        booking.type,
                        booking.days,
                        booking.start,
                        booking.end,
                        booking.duration,
                        booking.amount,
                        "INR",
                        booking.status,
                        "unpaid",
                        booking.purpose,
                        "Simulated booking for assignment demonstration."
                    ]
                );

            }

            console.log(
                `Created 5 demo bookings for user ${userId}`
            );
        }

        // Mark initialization as completed.

        await connection.query(
            `UPDATE booking_settings
             SET demo_bookings_seeded = TRUE
             WHERE user_id = ?`,
            [userId]
        );

        await connection.commit();

        return true;

    } catch (error) {

        await connection.rollback();

        console.error("Demo booking seed error:", error);

        throw error;

    } finally {

        connection.release();

    }
};
