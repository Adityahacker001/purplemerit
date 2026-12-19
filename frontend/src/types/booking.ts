
export type BookingStatus =
    | "pending"
    | "accepted"
    | "declined"
    | "cancelled"
    | "completed"
    | "expired";

export type CallType =
    | "video"
    | "audio"
    | "live_stream";

export type PaymentStatus =
    | "unpaid"
    | "paid"
    | "refund_pending"
    | "refunded";

export interface Booking {
    id: number;
    user_id: number;

    customer_name: string;
    customer_email: string | null;
    customer_image: string | null;

    call_type: CallType;

    booking_date: string;
    start_time: string;
    end_time: string;

    duration_minutes: number;

    amount: number | string;
    currency: string;

    status: BookingStatus;
    payment_status: PaymentStatus;

    purpose: string | null;
    description: string | null;

    meeting_link: string | null;
    cancellation_reason: string | null;

    created_at: string;
    updated_at: string;
}

export interface BookingStats {
    total_bookings: number;
    total_video_calls: number;
    total_audio_calls: number;
    total_live_streams: number;
    pending_requests: number;
    upcoming_calls: number;
    completed_calls: number;
}

export interface BookingData {
    bookings: Booking[];
    requests: Booking[];
    upcoming: Booking[];
    history: Booking[];
}

export interface BookingResponse {
    success: boolean;
    data: BookingData;
    message?: string;
}

export interface BookingStatsResponse {
    success: boolean;
    data: BookingStats;
    message?: string;
}

export interface BookingActionResponse {
    success: boolean;
    message: string;
    data: Booking;
}
