import db from "../config/db.js";

// Find user by email
export const findUserByEmail = async (email) => {
    const [rows] = await db.execute(
        "SELECT * FROM users WHERE email = ?",
        [email]
    );

    return rows[0];
};

// Find user by phone
export const findUserByPhone = async (phone) => {
    const [rows] = await db.execute(
        "SELECT * FROM users WHERE phone = ?",
        [phone]
    );

    return rows[0];
};

// Find user by ID
export const findUserById = async (id) => {
    const [rows] = await db.execute(
        `SELECT id, email, phone, is_verified,
         is_profile_completed, created_at
         FROM users WHERE id = ?`,
        [id]
    );

    return rows[0];
};

// Create email user
export const createUser = async (email, passwordHash) => {
    const [result] = await db.execute(
        "INSERT INTO users (email, password_hash) VALUES (?, ?)",
        [email, passwordHash]
    );

    return result.insertId;
};

// Update password
export const updatePassword = async (userId, passwordHash) => {
    await db.execute(
        "UPDATE users SET password_hash = ? WHERE id = ?",
        [passwordHash, userId]
    );
};

// Create mobile user
export const createPhoneUser = async (phone) => {
    const [result] = await db.execute(
        `INSERT INTO users (
            phone,
            is_verified,
            is_profile_completed
        ) VALUES (?, TRUE, FALSE)`,
        [phone]
    );

    return result.insertId;
};

// Verify mobile user
export const verifyPhoneUser = async (userId) => {
    await db.execute(
        "UPDATE users SET is_verified = TRUE WHERE id = ?",
        [userId]
    );
};