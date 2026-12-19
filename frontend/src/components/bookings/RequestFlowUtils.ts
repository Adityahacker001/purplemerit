import type { Booking } from "@/types/booking";
import { bookingTimestamp } from "./NextCallCard";
export function requestDeadline(booking: Booking, now: number, zone: string) {
    const created = Date.parse(booking.created_at);
    const start = bookingTimestamp(booking.booking_date, booking.start_time, zone);
    if (!Number.isFinite(created) || !Number.isFinite(start)) return "Awaiting response";
    const left = Math.min(created + 48 * 3600000, start - 2 * 3600000) - now;
    if (left <= 0) return "Response window passed";
    const mins = Math.ceil(left / 60000);
    return mins >= 60 ? `Respond in ${Math.ceil(mins / 60)}h` : `Respond in ${mins}m`;
}
export function overlapCount(booking: Booking, requests: Booking[]) {
    return requests.filter(other => other.id !== booking.id &&
        other.booking_date.slice(0,10) === booking.booking_date.slice(0,10) &&
        other.start_time.slice(0,5) < booking.end_time.slice(0,5) &&
        other.end_time.slice(0,5) > booking.start_time.slice(0,5)).length;
}
export function previousCallCount(booking: Booking, all: Booking[]) {
    return all.filter(item => item.status === "completed" && Boolean(booking.customer_email) &&
        item.customer_email === booking.customer_email).length;
}
export function paymentLabel(booking: Booking) {
    switch (booking.payment_status) {
        case "paid": return "Paid";
        case "refund_pending": return "Refund pending";
        case "refunded": return "Refunded";
        default: return "Unpaid";
    }
}
