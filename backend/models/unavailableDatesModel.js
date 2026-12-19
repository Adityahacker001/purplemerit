import db from "../config/db.js";

export const getUnavailableDates = async (userId) => {

    const [rows] = await db.query(
        `SELECT
            id,
            DATE_FORMAT(unavailable_date, '%Y-%m-%d') AS startDate,
            DATE_FORMAT(end_date, '%Y-%m-%d') AS endDate,
            reason
         FROM unavailable_dates
         WHERE user_id = ?
         ORDER BY unavailable_date ASC`,
        [userId]
    );

    return rows;
};

export const addUnavailableDate = async (
    userId,
    startDate,
    endDate,
    reason
) => {

    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        // Serialize date changes for this user
        await connection.query(
            "SELECT id FROM users WHERE id = ? FOR UPDATE",
            [userId]
        );

        // Check overlapping date ranges
        const [existing] = await connection.query(
            `SELECT id FROM unavailable_dates
             WHERE user_id = ?
             AND unavailable_date <= ?
             AND end_date >= ?`,
            [userId, endDate, startDate]
        );

        if (existing.length > 0) {
            const error = new Error(
                "These dates overlap with existing unavailable days."
            );

            error.status = 409;
            throw error;
        }

        const [result] = await connection.query(
            `INSERT INTO unavailable_dates
             (user_id, unavailable_date, end_date, reason)
             VALUES (?, ?, ?, ?)`,
            [userId, startDate, endDate, reason || null]
        );

        await connection.commit();

        return {
            id: result.insertId,
            startDate,
            endDate,
            reason
        };

    } catch (error) {

        await connection.rollback();
        throw error;

    } finally {

        connection.release();

    }
};

export const deleteUnavailableDate = async (userId, id) => {

    const [result] = await db.query(
        `DELETE FROM unavailable_dates
         WHERE id = ? AND user_id = ?`,
        [id, userId]
    );

    return result.affectedRows > 0;
};