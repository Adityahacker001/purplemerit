import bcrypt from "bcryptjs";
import db from "../config/db.js";
import { findUserByEmail } from "../models/userModel.js";
import { sendEmail } from "../services/emailService.js";
import { makeResetToken, hashResetToken, validResetToken, validPassword, resetUrl } from "../utils/passwordResetUtils.js";

const generic = "If an account exists for this email, a password reset link will be sent.";
const invalid = "Invalid or expired reset link. Please request a new one.";

export const forgotPassword = (req, res) => {
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({success:false,message:"Enter a valid email address."});
    }

    // Give the same response without waiting on SMTP or revealing account existence.
    res.status(200).json({success:true,message:generic});
    void issueReset(email).catch(error => {
        console.error("Password reset dispatch failed:", error.code || error.name || "error");
    });
};

async function issueReset(email) {
    const user = await findUserByEmail(email);
    if (!user?.email || !user.password_hash) return;

    const token = makeResetToken();
    const tokenHash = hashResetToken(token);
    const link = resetUrl(token);
    // One-minute per-account cooldown. New requests replace old tokens after the cooldown.
    await db.execute(
        `INSERT INTO auth_password_reset_tokens (user_id, token_hash, expires_at, requested_at)
         VALUES (?, ?, UTC_TIMESTAMP(6) + INTERVAL 15 MINUTE, UTC_TIMESTAMP(6))
         ON DUPLICATE KEY UPDATE
            token_hash = IF(requested_at <= UTC_TIMESTAMP(6) - INTERVAL 1 MINUTE, VALUES(token_hash), token_hash),
            expires_at = IF(requested_at <= UTC_TIMESTAMP(6) - INTERVAL 1 MINUTE, VALUES(expires_at), expires_at),
            requested_at = IF(requested_at <= UTC_TIMESTAMP(6) - INTERVAL 1 MINUTE, VALUES(requested_at), requested_at)`,
        [user.id, tokenHash]
    );
    const [rows] = await db.execute(
        "SELECT token_hash FROM auth_password_reset_tokens WHERE user_id = ?",
        [user.id]
    );
    if (rows[0]?.token_hash !== tokenHash) return;
    try {
        await sendEmail({
            to: user.email,
            subject: "Reset your Creators.app password",
            text: `We received a password reset request. Open this link: ${link}\nIt expires in 15 minutes. If you did not request this, ignore this email.`,
            html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:24px auto;padding:26px;border:1px solid #eee;border-radius:16px;color:#18181b">
                <h3>Creators.app</h3><h1 style="font-size:25px">Reset your password</h1>
                <p>We received a request to reset your password.</p>
                <p style="margin:28px 0"><a href="${link}" style="display:inline-block;padding:14px 24px;background:#18181b;color:white;border-radius:8px;text-decoration:none;font-weight:bold">Reset password</a></p>
                <p>This link expires in 15 minutes.</p><p style="color:#777;font-size:13px">If you did not request this, you can safely ignore this email.</p>
            </div>`
        });
        console.log("Password reset email accepted by SMTP.");
    } catch (error) {
        await db.execute("DELETE FROM auth_password_reset_tokens WHERE user_id = ? AND token_hash = ?", [user.id, tokenHash]);
        throw error;
    }
}

export const resetPassword = async (req, res) => {
    const { token, password } = req.body || {};
    if (!validResetToken(token)) return res.status(400).json({success:false,message:invalid});
    if (!validPassword(password)) return res.status(400).json({success:false,message:"Use at least 8 characters and at most 72 UTF-8 bytes."});

    const tokenHash = hashResetToken(token);
    let connection;
    let began = false;
    let email;
    try {
        // Avoid expensive bcrypt for random invalid tokens; recheck under lock below.
        const [matches] = await db.execute(
            "SELECT user_id FROM auth_password_reset_tokens WHERE token_hash = ? AND expires_at > UTC_TIMESTAMP(6)",
            [tokenHash]
        );
        if (!matches.length) return res.status(400).json({success:false,message:invalid});
        const passwordHash = await bcrypt.hash(password, 12);
        connection = await db.getConnection();
        await connection.beginTransaction();
        began = true;
        const [rows] = await connection.execute(
            "SELECT user_id FROM auth_password_reset_tokens WHERE token_hash = ? AND expires_at > UTC_TIMESTAMP(6) FOR UPDATE",
            [tokenHash]
        );
        if (!rows.length) {
            await connection.rollback();
            began = false;
            return res.status(400).json({success:false,message:invalid});
        }
        const userId = rows[0].user_id;
        const [users] = await connection.execute("SELECT email FROM users WHERE id = ? AND password_hash IS NOT NULL FOR UPDATE", [userId]);
        if (!users.length) {
            await connection.rollback();
            began = false;
            return res.status(400).json({success:false,message:invalid});
        }
        email = users[0].email;
        await connection.execute("UPDATE users SET password_hash = ? WHERE id = ?", [passwordHash, userId]);
        await connection.execute("DELETE FROM auth_password_reset_tokens WHERE user_id = ?", [userId]);
        // JWT iat is seconds. Tokens issued at or before this second will be rejected.
        await connection.execute(
            `INSERT INTO auth_password_reset_revocations (user_id, revoke_before)
             VALUES (?, ?)
             ON DUPLICATE KEY UPDATE revoke_before = GREATEST(revoke_before, VALUES(revoke_before))`,
            [userId, Math.floor(Date.now()/1000)]
        );
        await connection.commit();
        began = false;
        res.clearCookie("token", {httpOnly:true, secure:process.env.NODE_ENV === "production", sameSite:"lax", path:"/"});
        res.status(200).json({success:true,message:"Password reset successfully. Sign in with your new password."});
        if (email) void sendEmail({
            to:email,
            subject:"Your Creators.app password was changed",
            text:"Your password has been changed. If you did not make this change, contact support immediately."
        }).catch(error => console.error("Password change notification failed:", error.code || error.name || "error"));
    } catch (error) {
        if (connection && began) await connection.rollback().catch(() => {});
        console.error("Password reset error:", error.code || error.name || "error");
        return res.status(500).json({success:false,message:"Unable to reset password."});
    } finally {
        if (connection) connection.release();
    }
};
