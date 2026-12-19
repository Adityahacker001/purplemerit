"use client";

import styles from "./Bookings.module.css";
import liveStyles from "./LiveCall.module.css";

import { useEffect, useRef, useState } from "react";
import { Video, Phone, Radio, Ellipsis, XCircle, Clock } from "lucide-react";
import type { Booking } from "@/types/booking";
import { formatBookingTime, formatBookingAmount, formatCallType, getInitials } from "@/lib/bookingUtils";
import { callTiming, validMeetingLink, markMeetingOpened, isBookingToday } from "./NextCallCard";

interface Props {
    booking: Booking;
    busy: boolean;
    onDetails: () => void;
    onCancel: () => void;
    now?: number;
    timezone?: string;
    isNext?: boolean;
}

export default function UpcomingCallCard({ booking, busy, onDetails, onCancel, now = Date.now(), timezone = "Asia/Kolkata", isNext = false }: Props) {
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (!menuOpen) return;
        const outside = (event: PointerEvent) => {
            if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
        };
        const escape = (event: KeyboardEvent) => { if (event.key === "Escape") setMenuOpen(false); };
        document.addEventListener("pointerdown", outside);
        document.addEventListener("keydown", escape);
        return () => {
            document.removeEventListener("pointerdown", outside);
            document.removeEventListener("keydown", escape);
        };
    }, [menuOpen]);

    const date = new Date(booking.booking_date.slice(0, 10) + "T00:00:00Z");
    const isToday = isBookingToday(booking, now, timezone);
    const dayLabel = isToday ? "TODAY" : date.toLocaleDateString("en-IN", { weekday: "short", timeZone: "UTC" }).toUpperCase();
    const Icon = booking.call_type === "video" ? Video : booking.call_type === "audio" ? Phone : Radio;
    const timing = callTiming(booking, now, timezone);
    const url = validMeetingLink(booking.meeting_link);

    return (
        <article className={styles.upcomingRow}>
            <div title={booking.booking_date.slice(0, 10)} className={`${styles.calendar} ${isToday ? styles.today : ""}`}>
                <span className={styles.calendarDay}>{dayLabel}</span>
                <span className={styles.calendarNumber}>{date.getUTCDate()}</span>
            </div>
            <div className={styles.upcomingPerson}>
                <div className={styles.smallAvatar}>
                    {booking.customer_image ? <img src={booking.customer_image} alt="" className={styles.avatarImg} /> : getInitials(booking.customer_name)}
                </div>
                <div className={styles.personInfo}>
                    <h3 className={styles.name}>{booking.customer_name}</h3>
                    <p className={styles.upcomingMeta}>
                        <Icon size={12} /> {formatBookingTime(booking.start_time)} – {formatBookingTime(booking.end_time)} · {formatCallType(booking.call_type)} · {booking.duration_minutes} min · {formatBookingAmount(booking.amount, booking.currency)}
                    </p>
                </div>
            </div>
            <div className={styles.actions}>
                {timing.isLive ? (
                    <span className={liveStyles.liveBadge}><span className={liveStyles.liveDot} />Live</span>
                ) : timing.canJoin ? (
                    <span className={styles.joinBadge}><Clock size={12} /> Starts {timing.label}</span>
                ) : null}
                {timing.canJoin ? (
                    url ? (
                        <a href={url} target="_blank" rel="noopener noreferrer" onClick={() => markMeetingOpened(booking)}
                            className={`${styles.primary} ${timing.isLive ? liveStyles.liveAction : ""}`}>
                            <Icon size={14} /> {timing.isLive ? "Join now" : "Join"}
                        </a>
                    ) : (
                        <button type="button" disabled title="Meeting link not available" className={`${styles.primary} ${timing.isLive ? liveStyles.liveAction : ""}`}>
                            <Icon size={14} /> {timing.isLive ? "Join now" : "Join"}
                        </button>
                    )
                ) : (
                    isNext && isToday && Number.isFinite(timing.start) && timing.start > now
                        ? <span className={styles.callType}><Clock size={12} /> Starts {timing.label}</span>
                        : <button type="button" onClick={onDetails} className={styles.secondary}>Details</button>
                )}
                <div className={styles.menuWrap} ref={menuRef}>
                    <button type="button" aria-label="Booking actions" aria-expanded={menuOpen} disabled={busy} onClick={() => setMenuOpen(v => !v)} className={styles.more}><Ellipsis size={19} /></button>
                    {menuOpen && (
                        <div className={styles.menu}>
                            <button type="button" onClick={() => { setMenuOpen(false); onDetails(); }} className={styles.menuItem}>View details</button>
                            <button type="button" disabled={busy} onClick={() => { setMenuOpen(false); onCancel(); }} className={styles.dangerItem}><XCircle size={15} /> Cancel booking</button>
                        </div>
                    )}
                </div>
            </div>
        </article>
    );
}
