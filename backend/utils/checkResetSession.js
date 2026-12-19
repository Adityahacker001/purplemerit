import db from "../config/db.js";

// Call this from authMiddleware after jwt.verify and before req.user is assigned.
export async function isResetSessionRevoked(decoded) {
    if (!Number.isSafeInteger(decoded?.iat) || !decoded?.id) return true;
    const [rows] = await db.execute(
        "SELECT revoke_before FROM auth_password_reset_revocations WHERE user_id = ?",
        [decoded.id]
    );
    return rows.length > 0 && decoded.iat <= Number(rows[0].revoke_before);
}
