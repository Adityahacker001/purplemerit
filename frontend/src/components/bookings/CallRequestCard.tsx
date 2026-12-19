"use client";

import styles from "./Bookings.module.css";

import flow from "./RequestFlows.module.css";
import { ChevronRight, CalendarDays, Clock, Loader2, Video, Phone, Radio } from "lucide-react";
import type { Booking } from "@/types/booking";
import { formatBookingTime, formatBookingDate, formatBookingAmount, formatCallType, getInitials } from "@/lib/bookingUtils";

interface Props {
    booking: Booking;
    busy: boolean;
    onAccept: () => void;
    onDecline: () => void;
    previousCalls?: number;
    conflicts?: number;
    deadline?: string;
    selected?: boolean;
    onDetails: () => void;
}

export default function CallRequestCard({ booking, busy, onAccept, onDecline, previousCalls = 0, conflicts = 0, deadline = "Awaiting response", selected = false, onDetails }: Props) {
    const Icon = booking.call_type === "video" ? Video : booking.call_type === "audio" ? Phone : Radio;

    return (
        <article className={`${styles.request} ${selected ? flow.selectedCard : ""}`}>
            <div className={styles.requestTop}>
                <div className={styles.person}>
                    <div className={styles.avatar}>
                        {booking.customer_image ? <img src={booking.customer_image} alt="" className={styles.avatarImg} /> : getInitials(booking.customer_name)}
                    </div>
                    <div className={styles.personInfo}>
                        <div className={styles.personLine}>
                            <h3 className={styles.name}>{booking.customer_name}</h3>
                            <span className={styles.callType}>
                                <Icon size={13} /> {formatCallType(booking.call_type)} · {booking.duration_minutes} min
                            </span>
                        </div>
                        <p className={styles.muted}>
                            {booking.customer_email ? booking.customer_email + " · " : ""}
                            {previousCalls === 0 ? "First-time booking" : `${previousCalls} completed call${previousCalls === 1 ? "" : "s"} before`}
                        </p>
                    </div>
                </div>
                <div className={styles.fee}>
                    <p className={styles.feeAmount}>{formatBookingAmount(booking.amount, booking.currency)}</p>
                    <span className={styles.responseBadge}>
                        <Clock size={12} /> {deadline}
                    </span>
                </div>
            </div>

            <p className={styles.dateLine}>
                <CalendarDays size={14} /> {formatBookingDate(booking.booking_date)} · {formatBookingTime(booking.start_time)} – {formatBookingTime(booking.end_time)}
            </p>

            {conflicts > 0 && <p className={flow.conflict}><Clock size={12} /> {conflicts} other request{conflicts === 1 ? "" : "s"} for overlapping time</p>}
            {booking.description && <p className={flow.previewMessage}>“{booking.description}”</p>}

            <div className={styles.requestBottom}>
                <button type="button" onClick={onDetails} className={styles.textButton}>View details <ChevronRight size={13} /></button>
                <div className={styles.actions}>
                    <button type="button" disabled={busy} onClick={onDecline} className={styles.secondary}>Decline</button>
                    <button type="button" disabled={busy} onClick={onAccept} className={styles.primary}>
                        {busy && <Loader2 size={13} className="animate-spin" />} Accept
                    </button>
                </div>
            </div>
        </article>
    );
}
