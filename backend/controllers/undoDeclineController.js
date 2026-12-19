// Undo only a recent UNPAID decline; never reverse a paid/refunded transaction.
import db from "../config/db.js";

export async function undoDecline(req, res) {
    try {
        const id = Number(req.params.id);
        if (!Number.isSafeInteger(id) || id < 1) return res.status(400).json({success:false,message:"Invalid booking ID."});
        const [result] = await db.execute(
            `UPDATE bookings
             SET status = 'pending', cancellation_reason = NULL
             WHERE id = ? AND user_id = ? AND status = 'declined'
             AND payment_status = 'unpaid'
             AND updated_at >= NOW() - INTERVAL 30 SECOND`,
            [id, req.user.id]
        );
        if (!result.affectedRows) return res.status(409).json({success:false,message:"This decline cannot be undone, or the undo window has closed."});
        return res.json({success:true,message:"Request restored."});
    } catch (error) {
        console.error("Undo decline error:", error);
        return res.status(500).json({success:false,message:"Unable to restore request."});
    }
}
