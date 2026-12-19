
import db from "../config/db.js";

// Get all bookings belonging to a creator

export const getBookings = async (userId) => {
    const [rows] = await db.query(
        `SELECT
            *,
            DATE_FORMAT(booking_date, '%Y-%m-%d') AS booking_date
         FROM bookings
         WHERE user_id = ?
         ORDER BY booking_date ASC, start_time ASC`,
        [userId]
    );

    return rows;
};

// Get a specific booking

export const getBookingById = async (bookingId, userId) => {
    const [rows] = await db.query(
        `SELECT
            *,
            DATE_FORMAT(booking_date, '%Y-%m-%d') AS booking_date
         FROM bookings
         WHERE id = ? AND user_id = ?`,
        [bookingId, userId]
    );

    return rows[0] || null;
};

// Get dashboard statistics

export const getBookingStats = async (userId) => {
    const [rows] = await db.query(
        `SELECT
            COUNT(*) AS total_bookings,

            COUNT(CASE
                WHEN call_type = 'video'
                THEN 1
            END) AS total_video_calls,

            COUNT(CASE
                WHEN call_type = 'audio'
                THEN 1
            END) AS total_audio_calls,

            COUNT(CASE
                WHEN call_type = 'live_stream'
                THEN 1
            END) AS total_live_streams,

            COUNT(CASE
                WHEN status = 'pending'
                THEN 1
            END) AS pending_requests,

            COUNT(CASE
                WHEN status = 'accepted'
                AND booking_date >= CURDATE()
                THEN 1
            END) AS upcoming_calls,

            COUNT(CASE
                WHEN status = 'completed'
                THEN 1
            END) AS completed_calls

         FROM bookings
         WHERE user_id = ?`,
        [userId]
    );

    return rows[0];
};

// Accept a pending booking

export const acceptBooking = async (bookingId, userId) => {
    const [result] = await db.query(
        `UPDATE bookings
         SET status = 'accepted'
         WHERE id = ?
         AND user_id = ?
         AND status = 'pending'`,
        [bookingId, userId]
    );

    return result.affectedRows > 0;
};

// Decline a pending booking

export const declineBooking = async (
    bookingId,
    userId,
    reason
) => {
    const [result] = await db.query(
        `UPDATE bookings
         SET
            status = 'declined',
            cancellation_reason = ?,
            payment_status = CASE
                WHEN payment_status = 'paid'
                THEN 'refund_pending'
                ELSE payment_status
            END
         WHERE id = ?
         AND user_id = ?
         AND status = 'pending'`,
        [reason || null, bookingId, userId]
    );

    return result.affectedRows > 0;
};

// Cancel an accepted booking

export const cancelBooking = async (
    bookingId,
    userId,
    reason
) => {
    const [result] = await db.query(
        `UPDATE bookings
         SET
            status = 'cancelled',
            cancellation_reason = ?,
            payment_status = CASE
                WHEN payment_status = 'paid'
                THEN 'refund_pending'
                ELSE payment_status
            END
         WHERE id = ?
         AND user_id = ?
         AND status = 'accepted'`,
        [reason || null, bookingId, userId]
    );

    return result.affectedRows > 0;
};
