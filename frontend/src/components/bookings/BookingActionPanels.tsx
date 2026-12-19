"use client";

import { useEffect, useRef, useState, useId } from "react";
import type { ReactNode } from "react";
import { X, CalendarDays, Video, Phone, Radio, Wallet, Clock, AlertCircle } from "lucide-react";
import type { Booking } from "@/types/booking";
import { formatBookingAmount, formatBookingDate, formatBookingTime, formatCallType, getInitials } from "@/lib/bookingUtils";
import { paymentLabel } from "./RequestFlowUtils";
import css from "./RequestFlows.module.css";

function Overlay({ children, onClose, busy, drawer = false, titleId }: {
    children: ReactNode; onClose: () => void; busy: boolean; drawer?: boolean; titleId: string;
}) {
    const dialog = useRef<HTMLDialogElement>(null);
    useEffect(() => {
        const node = dialog.current;
        if (node && !node.open) node.showModal();
        return () => { if (node?.open) node.close(); };
    }, []);
    return (
        <dialog ref={dialog} className={drawer ? css.drawer : css.modal} aria-labelledby={titleId}
            onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}
            onClick={event => { if (event.target === event.currentTarget && !busy) onClose(); }}>
            <div className={css.panelInner}>{children}</div>
        </dialog>
    );
}
export function RequestDetailsPanel({ booking, previousCalls, conflicts, deadline, timezone, busy, error, onClose, onAccept, onDecline }: {
    booking: Booking; previousCalls: number; conflicts: number; deadline: string; timezone: string;
    busy: boolean; error?: string; onClose: () => void; onAccept: () => void; onDecline: () => void;
}) {
    const titleId = useId();
    const Icon = booking.call_type === "audio" ? Phone : booking.call_type === "live_stream" ? Radio : Video;
    const first = booking.customer_name.split(" ")[0];
    return (
        <Overlay drawer titleId={titleId} busy={busy} onClose={onClose}>
            <header className={css.drawerHead}>
                <div className={css.avatar}>{booking.customer_image ? <img src={booking.customer_image} alt="" /> : getInitials(booking.customer_name)}</div>
                <div className={css.person}>
                    <h2 id={titleId}>{booking.customer_name}</h2>
                    {booking.customer_email && <p>{booking.customer_email}</p>}
                    <div className={css.chips}><span>{previousCalls ? `Booked ${previousCalls} call${previousCalls === 1 ? "" : "s"} before` : "First-time booking"}</span><span className={css.deadline}><Clock size={12} />{deadline}</span></div>
                </div>
                <button className={css.close} type="button" aria-label="Close" onClick={onClose} disabled={busy}><X size={18}/></button>
            </header>
            <div className={css.drawerBody}>
                <div className={css.infoRow}><span className={css.infoIcon}><Icon size={18} /></span><div><p>Call</p><strong>{formatCallType(booking.call_type)} · {booking.duration_minutes} min</strong></div></div>
                <div className={css.infoRow}><span className={css.infoIcon}><CalendarDays size={18} /></span><div><p>When</p><strong>{formatBookingDate(booking.booking_date)} · {formatBookingTime(booking.start_time)} – {formatBookingTime(booking.end_time)} {timezone === "Asia/Kolkata" ? "IST" : timezone}</strong>{conflicts > 0 && <p>{conflicts} other overlapping request{conflicts === 1 ? "" : "s"}.</p>}</div></div>
                <div className={css.infoRow}><span className={css.infoIcon}><Wallet size={18} /></span><div><p>Payment</p><strong>{formatBookingAmount(booking.amount, booking.currency)} · {paymentLabel(booking)}</strong><p>{booking.payment_status === "paid" ? "Declining marks the payment as refund pending." : "Payment status from your booking records."}</p></div></div>
                <section className={css.message}><p>Message from {first}</p>{booking.purpose && <strong>{booking.purpose}</strong>}<div>{booking.description || "No message provided."}</div></section>
                {error && <p role="alert" className={css.error}>{error}</p>}
            </div>
            <footer className={css.drawerFooter}>
                <button className={css.outlineDanger} disabled={busy} type="button" onClick={onDecline}>Decline</button>
                <button className={css.primary} disabled={busy} type="button" onClick={onAccept}>{busy ? "Processing..." : "Accept"}</button>
            </footer>
        </Overlay>
    );
}
export function DeclineRequestModal({ booking, busy, error, onClose, onConfirm }: {
    booking: Booking; busy: boolean; error?: string; onClose: () => void; onConfirm: (reason: string) => void;
}) {
    const titleId = useId();
    const first = booking.customer_name.split(" ")[0];
    const reasons = ["I’m not available then", "Not something I offer", "Fully booked this week", "Other"];
    const [reason, setReason] = useState(reasons[0]);
    const [message, setMessage] = useState("");
    return (
        <Overlay titleId={titleId} busy={busy} onClose={onClose}>
            <div className={css.modalHeader}><div><h2 id={titleId}>Decline {first}’s request?</h2><p>{formatBookingDate(booking.booking_date)} · {formatBookingTime(booking.start_time)} · {formatCallType(booking.call_type)} · {booking.duration_minutes} min · {formatBookingAmount(booking.amount, booking.currency)}</p></div><button className={css.close} type="button" aria-label="Close" onClick={onClose} disabled={busy}><X size={18}/></button></div>
            <form onSubmit={event => { event.preventDefault(); if (!busy) onConfirm(reason + (message.trim() ? "\nMessage: " + message.trim() : "")); }}>
                <fieldset className={css.reasonGroup} disabled={busy}><legend>Reason</legend><div className={css.reasons}>{reasons.map(item => <button key={item} type="button" aria-pressed={reason === item} className={reason === item ? css.selectedReason : css.reason} onClick={() => setReason(item)}>{item}</button>)}</div></fieldset>
                <label className={css.label} htmlFor={titleId + "-message"}>Message for {first} <span>(optional)</span></label>
                <p className={css.help}>Add a short note explaining why. It will be saved with the request.</p>
                <div className={css.textareaWrap}><textarea id={titleId + "-message"} value={message} onChange={event => setMessage(event.target.value)} maxLength={300} rows={4} disabled={busy} placeholder={`e.g. “So sorry ${first}, I’m travelling that day — would love to chat another time!”`} /><span>{message.length} / 300</span></div>
                <label className={css.checkbox}><input type="checkbox" disabled /> <span>Send my booking link so {first} can pick another time<small>Booking-link notifications are not connected yet.</small></span></label>
                <div className={css.refundNote}><Wallet size={16} />{booking.payment_status === "paid" ? "The payment will be marked refund pending. The refund is not immediate." : "No paid amount to refund. The request will be declined."}</div>
                {error && <p role="alert" className={css.error}>{error}</p>}
                <div className={css.modalActions}><button className={css.secondary} type="button" disabled={busy} onClick={onClose}>Cancel</button><button className={css.danger} type="submit" disabled={busy}>{busy ? "Declining..." : "Decline request"}</button></div>
            </form>
        </Overlay>
    );
}
export function BulkCancelModal({ count, busy, error, onClose, onConfirm }: { count: number; busy: boolean; error?: string; onClose: () => void; onConfirm: (reason: string) => void }) {
    const titleId = useId();
    const [reason, setReason] = useState("");
    return <Overlay titleId={titleId} busy={busy} onClose={onClose}>
        <div className={css.modalHeader}><div><h2 id={titleId}>Cancel all upcoming calls?</h2><p>You are about to cancel {count} scheduled call{count === 1 ? "" : "s"}.</p></div><button type="button" className={css.close} disabled={busy} onClick={onClose} aria-label="Close"><X size={18}/></button></div>
        <form onSubmit={e => {e.preventDefault(); if (!busy) onConfirm(reason.trim() || "Creator cancelled all upcoming calls");}}>
            <p className={css.refundNote}><AlertCircle size={17}/> In-progress calls are excluded. Paid cancellations will be marked refund pending.</p>
            <label className={css.label} htmlFor={titleId + "-reason"}>Reason (optional)</label>
            <div className={css.textareaWrap}><textarea id={titleId + "-reason"} disabled={busy} rows={3} maxLength={300} value={reason} onChange={e => setReason(e.target.value)} placeholder="Why are you cancelling?" /><span>{reason.length}/300</span></div>
            {error && <p role="alert" className={css.error}>{error}</p>}
            <div className={css.modalActions}><button type="button" className={css.secondary} disabled={busy} onClick={onClose}>Keep calls</button><button type="submit" disabled={busy || count === 0} className={css.danger}>{busy ? "Cancelling..." : "Cancel all upcoming calls"}</button></div>
        </form>
    </Overlay>;
}
