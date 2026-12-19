BOOKING REQUEST FLOWS — frontend and unpaid undo endpoint

1. Copy every .tsx, .ts and .module.css at the archive root to
   frontend/src/components/bookings/. Replace same-name files.
   Keep Bookings.module.css, LiveCall.module.css, BookingStats.tsx,
   BookingDetailsModal.tsx and CancelBookingModal.tsx (still required for
   individual accepted-call cancellations). Existing live-call logic retained.
2. If you customized the AI card in BookingDashboard.tsx, preserve your own
   AI-card JSX by copying it into the aside after NextCallCard.
3. Copy backend/controllers/undoDeclineController.js to your backend/controllers.
4. In backend/routes/bookingRoutes.js, add:
   import { undoDecline } from "../controllers/undoDeclineController.js";
   Add the authenticated PATCH route alongside your existing booking routes,
   before a catch-all parameter route or export:
   router.patch("/:id/undo-decline", authMiddleware, undoDecline);
   If router.use(authMiddleware) already runs first, you can omit duplicate
   middleware. Use the actual name of your authentication middleware.
   Backend assumes bookings.updated_at is automatically updated and
   cancellation_reason is nullable (as in your previous booking model).
   Undo is intentionally allowed only for unpaid bookings within 30 seconds.
5. Restart backend and frontend. Run npx tsc --noEmit inside frontend.
6. Test pending request View details, Accept, Decline, optional message,
   unpaid Undo, individual cancel and Cancel all upcoming calls.

Important: this uses existing booking APIs and does not invent money refunds
or delivery of messages. For paid bookings the status is refund_pending until
your payment provider confirms the refund. The Send booking link checkbox is
disabled until notification delivery exists. Decline reason+message are saved
together in cancellation_reason. Request countdown is informational; backend
does not enforce expiry/overlaps yet. Brands/fans classification and public
booking link require data/routes not supplied. Earnings use completed, paid
booking records for current month, not fake Figma values. Bulk cancellation
calls individual cancel endpoints and reports partial failures; server-side
bulk transaction is not implemented. UI does not cancel live calls via bulk.
The AI card contains the Figma sample text only; View all is disabled until a real AI activity page exists. Preserve your own AI markup if preferred.
No DB migration needed if updated_at and cancellation_reason already exist.
