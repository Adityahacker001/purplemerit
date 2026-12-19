
"use client";

import styles from "./Bookings.module.css";
import flow from "./RequestFlows.module.css";
import api from "@/services/api";
import { RequestDetailsPanel, DeclineRequestModal, BulkCancelModal } from "./BookingActionPanels";
import { requestDeadline, overlapCount, previousCallCount } from "./RequestFlowUtils";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import {
    CalendarClock,
    ChevronRight,
    Sparkles,
    CalendarDays,
    Loader2,
    Check,
    X
} from "lucide-react";

import axios from "axios";

import BookingStats from "./BookingStats";
import CallRequestCard from "./CallRequestCard";
import UpcomingCallCard from "./UpcomingCallCard";
import NextCallCard, { callTiming } from "./NextCallCard";
import { availabilityService } from "@/services/availabilityService";
import { formatBookingDate, formatBookingTime, formatCallType, formatBookingAmount } from "@/lib/bookingUtils";
import BookingDetailsModal from "./BookingDetailsModal";
import CancelBookingModal from "./CancelBookingModal";

import { bookingService } from "@/services/bookingService";

import type {
    Booking,
    BookingData,
    BookingStats as BookingStatsType
} from "@/types/booking";

type BookingAction = "accept" | "decline" | "cancel";

interface Confirmation {
    booking: Booking;
    mode: "decline" | "cancel";
}

export default function BookingDashboard() {

    const router = useRouter();

    const [data, setData] = useState<BookingData | null>(null);
    const [stats, setStats] = useState<BookingStatsType | null>(null);

    const [loading, setLoading] = useState(true);
    const [busyId, setBusyId] = useState<number | null>(null);

    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");
    const [toast, setToast] = useState("");

    const [selectedBooking, setSelectedBooking] =
        useState<Booking | null>(null);

    const [confirmation, setConfirmation] =
        useState<Confirmation | null>(null);

    const actionLock = useRef(false);
    const [showHistory, setShowHistory] = useState(false);
    const [bulkIds, setBulkIds] = useState<number[]>([]);
    const [bulkOpen, setBulkOpen] = useState(false);
    const [bulkBusy, setBulkBusy] = useState(false);
    const [undoId, setUndoId] = useState<number | null>(null);
    const [showSummary, setShowSummary] = useState(false);
    const [now, setNow] = useState(Date.now);
    const [timezone, setTimezone] = useState("Asia/Kolkata");

    useEffect(() => {
        const timer = window.setInterval(() => setNow(Date.now()), 15000);
        let active = true;
        availabilityService.getAvailability().then(response => {
            const zone = response.data?.settings?.timezone;
            if (active && response.success && typeof zone === "string") {
                new Intl.DateTimeFormat("en-IN", { timeZone: zone });
                setTimezone(zone);
            }
        }).catch(() => { /* Retain default timezone if unavailable. */ });
        return () => { active = false; window.clearInterval(timer); };
    }, []);

    // Load booking data and statistics

    const loadDashboard = async () => {

        const [bookingResponse, statsResponse] =
            await Promise.all([
                bookingService.getBookings(),
                bookingService.getStats()
            ]);

        if (!bookingResponse.success || !statsResponse.success) {

            throw new Error("Unable to load booking dashboard.");

        }

        setData(bookingResponse.data);
        setStats(statsResponse.data);

    };

    useEffect(() => {

        loadDashboard()
            .catch(() => {
                setError("Unable to load bookings. Please try again.");
            })
            .finally(() => setLoading(false));

    }, []);

    // Hide toast automatically

    useEffect(() => {

        if (!toast) return;

        const timer = setTimeout(() => { setToast(""); setUndoId(null); }, 10000);

        return () => clearTimeout(timer);

    }, [toast]);

    // Accept, decline or cancel booking

    const handleAction = async (
        booking: Booking,
        action: BookingAction,
        reason = ""
    ) => {

        if (actionLock.current) return;

        actionLock.current = true;

        setBusyId(booking.id);
        setError("");
        setActionError("");
        setToast("");
        setUndoId(null);

        try {

            let response;

            switch (action) {

                case "accept":
                    response = await bookingService.acceptBooking(
                        booking.id
                    );
                    break;

                case "decline":
                    response = await bookingService.declineBooking(
                        booking.id,
                        reason
                    );
                    break;

                case "cancel":
                    response = await bookingService.cancelBooking(
                        booking.id,
                        reason
                    );
                    break;

            }

            if (!response.success) {

                throw new Error(response.message);

            }

            const updatedBooking = response.data;

            // Update booking lists immediately

            setData(previous => {

                if (!previous) return previous;

                const bookings = previous.bookings.map(item =>
                    item.id === updatedBooking.id
                        ? updatedBooking
                        : item
                );

                return {
                    bookings,
                    requests: bookings.filter(
                        item => item.status === "pending"
                    ),
                    upcoming: bookings.filter(
                        item => item.status === "accepted"
                    ),
                    history: bookings.filter(
                        item => [
                            "declined",
                            "cancelled",
                            "completed",
                            "expired"
                        ].includes(item.status)
                    )
                };

            });

            setConfirmation(null);
            setSelectedBooking(null);
            if (action === "decline") {
                setShowSummary(true);
                const first = booking.customer_name.split(" ")[0];
                setToast(updatedBooking.payment_status === "refunded"
                    ? `Request declined · ${first} is refunded ${formatBookingAmount(booking.amount, booking.currency)}`
                    : updatedBooking.payment_status === "refund_pending"
                    ? "Request declined · Refund pending"
                    : "Request declined");
                if (updatedBooking.payment_status === "unpaid") setUndoId(updatedBooking.id);
            } else {
                setToast(response.message);
            }

            // Refresh data from the database

            try {

                await loadDashboard();

            } catch {

                setError(
                    "Booking updated, but dashboard refresh failed."
                );

            }

        } catch (err) {

            const message = axios.isAxiosError(err)
                ? err.response?.data?.message || "Booking action failed."
                : err instanceof Error
                    ? err.message
                    : "Something went wrong.";

            if (action === "accept") {

                setError(message);

            } else {

                setActionError(message);

            }

        } finally {

            actionLock.current = false;
            setBusyId(null);

        }

    };

    const openConfirmation = (
        booking: Booking,
        mode: "decline" | "cancel"
    ) => {

        if (actionLock.current) return;

        setActionError("");
        setSelectedBooking(null);
        setConfirmation({ booking, mode });

    };

    const handleUndo = async () => {
        if (undoId === null || actionLock.current) return;
        actionLock.current = true;
        setBusyId(undoId);
        try {
            const result = await api.patch("/bookings/" + undoId + "/undo-decline");
            if (!result.data.success) throw new Error(result.data.message || "Undo unavailable.");
            setUndoId(null);
            setToast("Request restored");
            await loadDashboard();
        } catch (err) {
            setError(axios.isAxiosError(err) ? err.response?.data?.message || "Unable to undo decline." : "Unable to refresh restored request.");
        } finally {
            actionLock.current = false;
            setBusyId(null);
        }
    };

    const handleBulkCancel = async (reason: string) => {
        if (actionLock.current || !data) return;
        actionLock.current = true;
        setBulkBusy(true);
        setActionError("");
        setUndoId(null);
        let succeeded = 0;
        let failed = 0;
        const cancelled = new Map<number, Booking>();
        try {
            for (const id of bulkIds) {
                const booking = data.bookings.find(item => item.id === id);
                const start = booking ? callTiming(booking, Date.now(), timezone).start : NaN;
                if (!booking || booking.status !== "accepted" || !Number.isFinite(start) || start <= Date.now()) {
                    failed++;
                    continue;
                }
                try {
                    const result = await bookingService.cancelBooking(id, reason);
                    if (!result.success) { failed++; continue; }
                    cancelled.set(id, result.data);
                    succeeded++;
                } catch { failed++; }
            }
            setData(previous => {
                if (!previous) return previous;
                const bookings = previous.bookings.map(item => cancelled.get(item.id) || item);
                return {
                    bookings,
                    requests: bookings.filter(item => item.status === "pending"),
                    upcoming: bookings.filter(item => item.status === "accepted"),
                    history: bookings.filter(item => ["declined", "cancelled", "completed", "expired"].includes(item.status))
                };
            });
            setBulkOpen(false);
            setBulkIds([]);
            setShowSummary(true);
            if (succeeded) setToast(`${succeeded} upcoming call${succeeded === 1 ? "" : "s"} cancelled`);
            if (failed) setError(`${failed} call${failed === 1 ? "" : "s"} could not be cancelled or had already started. Review the remaining calls.`);
            try { await loadDashboard(); } catch { setError("Could not refresh all bookings. Please refresh the page."); }
        } finally {
            setBulkBusy(false);
            actionLock.current = false;
        }
    };

    // Loading state

    if (loading) {

        return (

            <div className="flex min-h-[80vh] items-center justify-center">

                <Loader2
                    size={30}
                    className="animate-spin text-neutral-500"
                />

            </div>

        );

    }

    // Initial API failure

    if (!data || !stats) {

        return (

            <div className="p-10">

                <p className="text-sm text-red-600">
                    {error || "Unable to load dashboard."}
                </p>

                <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="mt-4 cursor-pointer rounded-lg bg-black px-4 py-2 text-sm text-white"
                >
                    Try again
                </button>

            </div>

        );

    }

    const upcoming = data.upcoming
        .filter(booking => {
            const timing = callTiming(booking, now, timezone);
            return !Number.isFinite(timing.end) || timing.end > now;
        })
        .sort((a, b) => {
            const aStart = callTiming(a, now, timezone).start;
            const bStart = callTiming(b, now, timezone).start;
            return (Number.isFinite(aStart) ? aStart : Infinity) - (Number.isFinite(bStart) ? bStart : Infinity);
        });
    const future = upcoming.filter(booking => callTiming(booking, now, timezone).start > now);
    const thisWeek = upcoming.filter(booking => {
        const start = callTiming(booking, now, timezone).start;
        return start >= now && start < now + 7 * 86400000;
    }).length;
    const monthFormat = new Intl.DateTimeFormat("en-CA", {year:"numeric", month:"2-digit", timeZone:timezone});
    const monthParts = monthFormat.formatToParts(now);
    const monthKey = monthParts.find(part => part.type === "year")?.value + "-" + monthParts.find(part => part.type === "month")?.value;
    const earned = data.bookings.filter(item => item.status === "completed" && item.payment_status === "paid" && item.booking_date.startsWith(monthKey));
    const currencyTotals = earned.reduce<Record<string,number>>((totals, item) => {
        totals[item.currency] = (totals[item.currency] || 0) + (Number(item.amount) || 0);
        return totals;
    }, {});
    const nextCall = upcoming.find(booking => Number.isFinite(callTiming(booking, now, timezone).start));
    const past = [
        ...data.history,
        ...data.upcoming.filter(booking => {
            const end = callTiming(booking, now, timezone).end;
            return Number.isFinite(end) && end <= now;
        })
    ].sort((a, b) => (b.booking_date + b.start_time).localeCompare(a.booking_date + a.start_time));

    return (

        <div className={styles.page}>

            {/* Header */}

            <header className={styles.header}>

                <div>

                    <h1 className={styles.heading}>
                        Bookings
                    </h1>

                    <p className={styles.subtitle}>
                        Manage 1:1 call requests from fans and brands, and your upcoming calls.
                    </p>

                </div>

                <button
                    type="button"
                    onClick={() =>
                        router.push("/dashboard/availability")
                    }
                    className={styles.manage}
                >

                    <CalendarClock size={16} />

                    Manage availability & pricing

                </button>

            </header>

            {/* Statistics */}

            <BookingStats stats={stats} bookings={data.bookings} />

            {error && (

                <div role="alert" className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                    {error}
                </div>

            )}

            <div className={styles.divider}>
                <div className={styles.contentGrid}>

                    <div className={styles.left}>
                        <div className={styles.historyBar}>
                            <button type="button" aria-expanded={showHistory} onClick={() => setShowHistory(v => !v)} className={styles.textButton}>
                                {showHistory ? "Back to bookings" : "Past calls"}
                                <ChevronRight size={15} className={showHistory ? "rotate-180" : ""} />
                            </button>
                        </div>

                        {showHistory ? (
                            <section>
                                <h2 className={styles.sectionHeading}>PAST CALLS · {past.length}</h2>
                                <div className={styles.list}>
                                    {past.length === 0 ? (
                                        <p className="p-8 text-center text-sm text-neutral-500">No past calls yet.</p>
                                    ) : past.map(booking => (
                                        <article key={booking.id} className="flex flex-wrap items-center gap-3 border-b border-neutral-100 p-4 last:border-b-0">
                                            <div className="min-w-0 flex-1">
                                                <h3 className="text-sm font-semibold">{booking.customer_name}</h3>
                                                <p className="mt-1 text-xs text-neutral-500">{formatBookingDate(booking.booking_date)} · {formatBookingTime(booking.start_time)} · {formatCallType(booking.call_type)}</p>
                                            </div>
                                            <span className="rounded-md bg-neutral-100 px-2 py-1 text-[11px] capitalize text-neutral-600">{booking.status === "accepted" ? "Time passed" : booking.status}</span>
                                            <button type="button" onClick={() => setSelectedBooking(booking)} className="cursor-pointer rounded-md border border-neutral-200 px-3 py-2 text-xs font-medium hover:bg-neutral-50">Details</button>
                                        </article>
                                    ))}
                                </div>
                            </section>
                        ) : (
                            <>
                                <section>
                                    <div className={styles.sectionHeader}>
                                        <div className={styles.sectionLabel}>
                                            <h2 className={styles.sectionHeading}>NEEDS YOUR RESPONSE</h2>
                                            <span className={styles.count}>{data.requests.length}</span>
                                        </div>
                                        <p className={styles.note}>Response target: within 48h, or 2h before the call.</p>
                                    </div>
                                    {data.requests.length === 0 ? (
                                        <div className="rounded-xl border border-dashed border-neutral-200 p-7 text-center">
                                            <p className="text-sm font-medium">You're all caught up!</p>
                                            <p className="mt-1 text-xs text-neutral-500">New call requests will appear here.</p>
                                        </div>
                                    ) : (
                                        <div className={styles.requests}>
                                            {data.requests.map(booking => (
                                                <CallRequestCard
                                                    key={booking.id}
                                                    booking={booking}
                                                    busy={busyId !== null || bulkBusy}
                                                    previousCalls={previousCallCount(booking, data.bookings)}
                                                    conflicts={overlapCount(booking, data.requests)}
                                                    deadline={requestDeadline(booking, now, timezone)}
                                                    selected={selectedBooking?.id === booking.id}
                                                    onDetails={() => { setError(""); setSelectedBooking(booking); }}
                                                    onAccept={() => void handleAction(booking, "accept")}
                                                    onDecline={() => openConfirmation(booking, "decline")}
                                                />
                                            ))}
                                        </div>
                                    )}
                                </section>

                                <section>
                                    <div className={styles.sectionHeader}>
                                        <div className={styles.sectionLabel}>
                                            <h2 className={styles.sectionHeading}>UPCOMING</h2>
                                            <span className={styles.count}>{upcoming.length}</span>
                                        </div>
                                    </div>
                                    <div className={styles.list}>
                                        {upcoming.length === 0 ? (
                                            <div className="flex flex-col items-center gap-2 p-8 text-center">
                                                <CalendarDays size={25} className="text-neutral-400" />
                                                <p className="text-sm font-medium">No upcoming calls</p>
                                                <p className="text-xs text-neutral-500">Accepted bookings will appear here.</p>
                                            </div>
                                        ) : upcoming.map(booking => (
                                            <UpcomingCallCard
                                                key={booking.id}
                                                booking={booking}
                                                busy={busyId !== null || bulkBusy}
                                                timezone={timezone}
                                                isNext={booking.id === nextCall?.id}
                                                now={now}
                                                onDetails={() => setSelectedBooking(booking)}
                                                onCancel={() => openConfirmation(booking, "cancel")}
                                            />
                                        ))}
                                    </div>
                                    {future.length > 0 && <div className={flow.bulkWrap}>
                                        <button type="button" disabled={bulkBusy || busyId !== null} className={flow.danger} onClick={() => { setActionError(""); setError(""); setBulkIds(future.map(item => item.id)); setBulkOpen(true); }}>Cancel all upcoming calls</button>
                                    </div>}
                                </section>
                            </>
                        )}
                    </div>

                    <aside className={styles.right}>
                        {(showSummary || data.history.some(item => item.status === "declined")) && <div className={flow.summary}>
                            <section className={flow.summaryCard}><p className={flow.summaryLabel}><CalendarClock size={15}/> Needs your response</p><p className={flow.summaryNumber}>{String(data.requests.length).padStart(2,"0")}</p><p className={flow.summaryNote}>Pending requests</p></section>
                            <section className={flow.summaryCard}><p className={flow.summaryLabel}><CalendarDays size={15}/> Upcoming this week</p><p className={flow.summaryNumber}>{String(thisWeek).padStart(2,"0")}</p><p className={flow.summaryNote}>Next 7 days</p></section>
                            <section className={flow.summaryCard}><p className={flow.summaryLabel}>Earned from calls · {new Intl.DateTimeFormat("en-IN", {month:"short", timeZone:timezone}).format(now)}</p><p className={flow.summaryNumber}>{Object.entries(currencyTotals).map(([currency,total]) => formatBookingAmount(total,currency)).join(" · ") || "No earnings yet"}</p><p className={flow.summaryNote}>Completed, paid calls</p></section>
                        </div>}
                        <NextCallCard
                            booking={nextCall}
                            now={now}
                            timezone={timezone}
                            onDetails={() => { if (nextCall) setSelectedBooking(nextCall); }}
                        />
                        <section className={styles.aiCard} title="Assignment demo: sample AI activity">
                            <Sparkles size={18} strokeWidth={1.7} className={flow.aiGlyph} />
                            <p className={flow.aiText}>Your AI agent spoke with 2 brands — Zomato and Lenskart</p>
                            <button type="button" disabled title="AI conversation page not connected" className={flow.aiView}>View all <ChevronRight size={14} /></button>
                        </section>
                    </aside>
                </div>
            </div>

            {selectedBooking && (selectedBooking.status === "pending" ? (
                <RequestDetailsPanel key={selectedBooking.id} booking={selectedBooking}
                    previousCalls={previousCallCount(selectedBooking, data.bookings)}
                    conflicts={overlapCount(selectedBooking, data.requests)}
                    deadline={requestDeadline(selectedBooking, now, timezone)}
                    timezone={timezone} busy={busyId !== null || bulkBusy} error={error}
                    onClose={() => setSelectedBooking(null)}
                    onAccept={() => void handleAction(selectedBooking, "accept")}
                    onDecline={() => openConfirmation(selectedBooking, "decline")} />
            ) : <BookingDetailsModal booking={selectedBooking} onClose={() => setSelectedBooking(null)} />)}

            {confirmation && confirmation.mode === "decline" && <DeclineRequestModal key={confirmation.booking.id}
                booking={confirmation.booking} busy={busyId !== null} error={actionError}
                onClose={() => { if (!actionLock.current) {setConfirmation(null); setActionError("");} }}
                onConfirm={reason => void handleAction(confirmation.booking, "decline", reason)} />}
            {confirmation && confirmation.mode === "cancel" && <CancelBookingModal key={confirmation.booking.id}
                booking={confirmation.booking} mode="cancel" busy={busyId !== null} error={actionError}
                onClose={() => { if (!actionLock.current) {setConfirmation(null); setActionError("");} }}
                onConfirm={reason => void handleAction(confirmation.booking, "cancel", reason)} />}
            {bulkOpen && <BulkCancelModal count={bulkIds.length} busy={bulkBusy} error={actionError}
                onClose={() => { if (!actionLock.current) {setBulkOpen(false); setBulkIds([]);} }}
                onConfirm={reason => void handleBulkCancel(reason)} />}

            {/* Success toast */}

            {toast && (

                <div
                    role="status"
                    className={flow.toast}
                >

                    <Check size={17} />

                    {toast}
                    {undoId !== null && <button type="button" disabled={busyId !== null || bulkBusy} onClick={() => void handleUndo()} style={{textDecoration:"underline",fontWeight:600}}>Undo</button>}
                    <button
                        type="button"
                        aria-label="Dismiss notification"
                        onClick={() => {setToast(""); setUndoId(null);}}
                        className="cursor-pointer"
                    >
                        <X size={14} />
                    </button>

                </div>

            )}

        </div>

    );
}
