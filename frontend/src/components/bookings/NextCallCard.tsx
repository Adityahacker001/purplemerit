"use client";

import styles from "./Bookings.module.css";
import liveStyles from "./LiveCall.module.css";
import requestFlow from "./RequestFlows.module.css";
import { useEffect, useRef } from "react";

import { Clock, Video, Phone, Radio } from "lucide-react";
import type { Booking } from "@/types/booking";
import { formatBookingDate, formatBookingTime, getInitials } from "@/lib/bookingUtils";

// Interpret stored date/time as creator-local wall time, not browser-local time.
export function bookingTimestamp(date: string, time: string, timezone: string): number {
    const match = /^([0-9]{4})-([0-9]{2})-([0-9]{2})/.exec(date);
    const clock = /^([0-9]{2}):([0-9]{2})(?::([0-9]{2}))?/.exec(time);
    if (!match || !clock) return NaN;
    const target = Date.UTC(+match[1], +match[2] - 1, +match[3], +clock[1], +clock[2], Number(clock[3] || 0));
    try {
        const formatter = new Intl.DateTimeFormat("en-GB", {
            timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit",
            hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
        });
        let result = target;
        for (let i = 0; i < 3; i++) {
            const p = formatter.formatToParts(result);
            const num = (type: string) => Number(p.find(part => part.type === type)?.value);
            const wall = Date.UTC(num("year"), num("month") - 1, num("day"), num("hour"), num("minute"), num("second"));
            const correction = target - wall;
            if (!correction) return result;
            result += correction;
        }
        return result;
    } catch {
        return NaN;
    }
}

export function callTiming(booking: Booking, now: number, timezone: string) {
    const start = bookingTimestamp(booking.booking_date, booking.start_time, timezone);
    const end = bookingTimestamp(booking.booking_date, booking.end_time, timezone);
    const minutes = Math.ceil((start - now) / 60000);
    const valid = Number.isFinite(start) && Number.isFinite(end) && end > start;
    const accepted = booking.status === "accepted";
    const isLive = accepted && valid && now >= start && now < end;
    const canJoin = accepted && valid && now >= start - 10 * 60000 && now < end;
    const elapsed = isLive ? Math.floor((now - start) / 60000) : 0;
    const label = !valid ? "Time unavailable"
        : now >= end ? "Scheduled time passed"
        : isLive ? (elapsed === 0 ? "Started just now" : `Started ${elapsed} min ago`)
        : minutes < 60 ? `in ${minutes} min`
        : minutes < 1440 ? `in ${Math.floor(minutes / 60)}h${minutes % 60 ? " " + minutes % 60 + "m" : ""}`
        : `in ${Math.ceil(minutes / 1440)} days`;
    return { start, end, canJoin, isLive, elapsed, label };
}

export function validMeetingLink(link: string | null | undefined) {
    if (!link) return null;
    try {
        const url = new URL(link);
        return url.protocol === "https:" ? url.href : null;
    } catch {
        return null;
    }
}

export function isBookingToday(booking: Booking, now: number, timezone: string) {
    try {
        const parts = new Intl.DateTimeFormat("en-CA", {
            timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit"
        }).formatToParts(now);
        const field = (name: string) => parts.find(part => part.type === name)?.value;
        return booking.booking_date.slice(0, 10) === `${field("year")}-${field("month")}-${field("day")}`;
    } catch {
        return false;
    }
}

const openedLinks = new Set<string>();
const reminders = new Set<string>();

function bookingKey(booking: Booking) {
    return `booking:${booking.id}:${booking.booking_date}:${booking.start_time}`;
}

function remembered(key: string, items: Set<string>) {
    if (items.has(key)) return true;
    try { return sessionStorage.getItem(key) === "1"; } catch { return false; }
}

function remember(key: string, items: Set<string>) {
    items.add(key);
    try { sessionStorage.setItem(key, "1"); } catch { /* Memory fallback above. */ }
}

// Opening the meeting link is not proof of attendance.
export function markMeetingOpened(booking: Booking) {
    remember(bookingKey(booking) + ":opened", openedLinks);
}

interface Props {
    booking?: Booking;
    now: number;
    timezone: string;
    onDetails: () => void;
}

export default function NextCallCard({ booking, now, timezone, onDetails }: Props) {
    const timing = booking ? callTiming(booking, now, timezone) : null;
    const url = validMeetingLink(booking?.meeting_link);
    const Icon = booking?.call_type === "audio" ? Phone : booking?.call_type === "live_stream" ? Radio : Video;
    const dialogRef = useRef<HTMLDialogElement>(null);
    const key = booking ? bookingKey(booking) : "";
    const isLate = Boolean(timing?.isLive && timing.elapsed >= 2);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog || !key) return;
        if (!isLate) {
            if (dialog.open) dialog.close();
            return;
        }
        if (remembered(key + ":opened", openedLinks) || remembered(key + ":reminder", reminders)) return;
        if (!dialog.open) {
            dialog.showModal();
            remember(key + ":reminder", reminders);
        }
    }, [key, isLate]);

    const closeReminder = () => dialogRef.current?.close();
    const onJoin = () => {
        if (booking) markMeetingOpened(booking);
        closeReminder();
    };

    const callType = booking?.call_type === "video" ? "Video" : booking?.call_type === "audio" ? "Voice" : "Live stream";

    return (
        <section className={styles.nextCall}>
            <div className={styles.nextHeader}>
                <h2 className={styles.nextLabel}>{timing?.isLive ? "Live now" : "Next call"}</h2>
                {timing && <span className={styles.nextTime}>{timing.label}</span>}
            </div>
            {booking ? (
                <>
                    <div className={styles.nextPerson}>
                        <div className={styles.nextAvatar}>
                            {booking.customer_image ? <img src={booking.customer_image} alt="" className={styles.avatarImg} /> : getInitials(booking.customer_name)}
                        </div>
                        <div className={styles.personInfo}>
                            <p className={styles.nextName}>{booking.customer_name}</p>
                            <p className={styles.nextMeta}>{isBookingToday(booking, now, timezone) ? "Today" : formatBookingDate(booking.booking_date)} · {formatBookingTime(booking.start_time)} · {callType} · {booking.duration_minutes} min</p>
                        </div>
                    </div>
                    {timing?.canJoin ? (
                        url ? (
                            <a href={url} target="_blank" rel="noopener noreferrer" onClick={onJoin}
                                className={`${styles.nextButton} ${timing.isLive ? liveStyles.liveAction : ""}`}>
                                {timing.isLive ? "Join now" : "Join call"}
                            </a>
                        ) : (
                            <button type="button" disabled title="Meeting link not available" className={`${styles.nextButton} ${timing.isLive ? liveStyles.liveAction : ""}`}>
                                {timing.isLive ? "Join now" : "Join call"}
                            </button>
                        )
                    ) : (
                        <button type="button" disabled className={`${styles.nextButton} ${requestFlow.opensAt}`}>{timing && Number.isFinite(timing.start) ? "Opens at " + new Intl.DateTimeFormat("en-IN", {timeZone:timezone,hour:"numeric",minute:"2-digit"}).format(timing.start - 10 * 60000) : "Time unavailable"}</button>
                    )}
                    <p className={styles.nextHint}>
                        {timing && !timing.canJoin ? "You can join 10 minutes before the call."
                            : !url ? "Meeting link is not available yet."
                            : timing?.isLive ? "Your scheduled call has started."
                            : timing?.canJoin ? `Check your camera and mic in the lobby before ${booking.customer_name.split(" ")[0]} joins.`
                            : "You can join 10 minutes before the call."}
                    </p>
                    <dialog key={key} ref={dialogRef} className={liveStyles.reminder} aria-labelledby="late-call-title">
                        <div className={liveStyles.reminderIcon}><Icon size={24} /></div>
                        <h2 id="late-call-title">Your call has started</h2>
                        <p>Your scheduled call with {booking.customer_name} is already in progress.</p>
                        {!url && <p className={liveStyles.linkNotice}>Meeting link is not available yet.</p>}
                        <div className={liveStyles.reminderActions}>
                            <button type="button" onClick={closeReminder} className={styles.secondary}>Dismiss</button>
                            {url && timing?.canJoin ? (
                                <a href={url} target="_blank" rel="noopener noreferrer" onClick={onJoin} className={`${styles.primary} ${liveStyles.liveAction}`}>Join now</a>
                            ) : (
                                <button type="button" onClick={() => { closeReminder(); onDetails(); }} className={styles.primary}>View details</button>
                            )}
                        </div>
                    </dialog>
                </>
            ) : (
                <div className={styles.nextEmpty}><Clock size={20} /> No upcoming calls scheduled.</div>
            )}
        </section>
    );
}
