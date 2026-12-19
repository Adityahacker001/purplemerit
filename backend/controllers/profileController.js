import db from "../config/db.js";
import cloudinary from "../config/cloudinary.js";

const getUserId = (req) => req.user?.id || req.userId;

// Check username availability
export const checkUsername = async (req, res) => {
    try {
        const username = String(req.query.username || "")
            .trim()
            .toLowerCase();

        if (!/^[a-z0-9_]{3,30}$/.test(username)) {
            return res.status(400).json({
                success: false,
                message: "Invalid username."
            });
        }

        const [rows] = await db.execute(
            "SELECT id FROM creator_profiles WHERE username = ?",
            [username]
        );

        return res.json({
            success: true,
            available: rows.length === 0
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Unable to check username."
        });
    }
};

// Upload image buffer to Cloudinary
const uploadImage = (buffer) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder: "purplemerit/profiles",
                resource_type: "image",
                allowed_formats: ["jpg", "jpeg", "png", "webp"]
            },
            (error, result) => {
                if (error) return reject(error);
                resolve(result);
            }
        );

        stream.end(buffer);
    });
};

// Complete creator profile
export const completeProfile = async (req, res) => {

    let connection;
    let uploadedImage;
    let committed = false;

    try {
        const userId = getUserId(req);

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized."
            });
        }

        const firstName = String(req.body.firstName || "").trim();
        const lastName = String(req.body.lastName || "").trim();
        const username = String(req.body.username || "")
            .trim()
            .toLowerCase();

        const fullName = `${firstName} ${lastName}`;

        if (
            !firstName ||
            !lastName ||
            fullName.length > 100 ||
            !/^[a-z0-9_]{3,30}$/.test(username)
        ) {
            return res.status(400).json({
                success: false,
                message: "Enter valid profile details."
            });
        }

        const [existing] = await db.execute(
            `SELECT id FROM creator_profiles
             WHERE username = ? OR user_id = ?`,
            [username, userId]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Username taken or profile already completed."
            });
        }

        // Upload optional profile photo
        if (req.file) {
            uploadedImage = await uploadImage(req.file.buffer);
        }

        const profileImage = uploadedImage?.secure_url || null;

        connection = await db.getConnection();

        await connection.beginTransaction();

        await connection.execute(
            `INSERT INTO creator_profiles
            (user_id, full_name, username, profile_image)
            VALUES (?, ?, ?, ?)`,
            [userId, fullName, username, profileImage]
        );

        await connection.execute(
            `UPDATE users
             SET is_profile_completed = TRUE
             WHERE id = ?`,
            [userId]
        );

        await connection.commit();
        committed = true;

        return res.status(201).json({
            success: true,
            message: "Profile completed successfully.",
            profile: {
                user_id: userId,
                full_name: fullName,
                username,
                profile_image: profileImage
            }
        });

    } catch (error) {

        if (connection && !committed) {
            await connection.rollback();
        }

        // Remove uploaded image if database saving failed
        if (uploadedImage && !committed) {
            await cloudinary.uploader
                .destroy(uploadedImage.public_id)
                .catch(console.error);
        }

        console.error(error);

        return res.status(
            error.code === "ER_DUP_ENTRY" ? 409 : 500
        ).json({
            success: false,
            message: error.code === "ER_DUP_ENTRY"
                ? "Username taken or profile already completed."
                : "Unable to complete profile."
        });

    } finally {
        if (connection) connection.release();
    }
};

// Get current creator profile
export const getProfile = async (req, res) => {
    try {
        const userId = getUserId(req);

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized."
            });
        }

        const [rows] = await db.execute(
            "SELECT * FROM creator_profiles WHERE user_id = ?",
            [userId]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Profile not found."
            });
        }

        return res.json({
            success: true,
            profile: rows[0]
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch profile."
        });
    }
};