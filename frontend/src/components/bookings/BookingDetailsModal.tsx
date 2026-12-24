
"use client";

import { X } from "lucide-react";

import type { Booking } from "@/types/booking";

import {
    formatBookingDate,
    formatBookingTime,
    formatBookingAmount,
    formatCallType
} from "@/lib/bookingUtils";

interface Props {
    booking: Booking;
    onClose: () => void;
}

export default function BookingDetailsModal({
    booking,
    onClose
}: Props) {

    const details = [
        ["Customer", booking.customer_name],
        ["Email", booking.customer_email || "Not provided"],
        ["Call type", formatCallType(booking.call_type)],
        ["Date", formatBookingDate(booking.booking_date)],
        [
            "Time",
            `${formatBookingTime(booking.start_time)} – ${formatBookingTime(booking.end_time)}`
        ],
        ["Duration", `${booking.duration_minutes} minutes`],
        [
            "Booking fee",
            formatBookingAmount(booking.amount, booking.currency)
        ],
        ["Status", booking.status],
        ["Payment", booking.payment_status.replaceAll("_", " ")],
        ["Purpose", booking.purpose || "Not provided"]
    ];

    return (

        <div
            onClick={onClose}
            className="fixed inset-0 z-[100] flex justify-end bg-black/40"
        >

            <aside
                role="dialog"
                aria-modal="true"
                aria-label="Booking details"
                onClick={event => event.stopPropagation()}
                className="flex h-dvh w-full max-w-[440px] flex-col overflow-hidden bg-white px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))] shadow-2xl"
            >

                <header className="flex shrink-0 items-center justify-between">

                    <h2 className="text-xl font-semibold">
                        Booking details
                    </h2>

                    <button
                        type="button"
                        aria-label="Close details"
                        onClick={onClose}
                        className="cursor-pointer rounded-lg p-2 hover:bg-neutral-100"
                    >
                        <X size={20} />
                    </button>

                </header>

                <div className="min-h-0 flex-1 overflow-y-auto">
                    <div className="mt-6 divide-y divide-neutral-100">

                        {details.map(([label, value]) => (

                            <div
                                key={label}
                                className="flex items-start justify-between gap-4 py-4 text-sm"
                            >

                                <span className="text-neutral-500">
                                    {label}
                                </span>

                                <span className="break-all text-right font-medium">
                                    {value}
                                </span>

                            </div>

                        ))}

                    </div>

                    <div className="mt-5 rounded-xl bg-neutral-50 p-4">

                        <h3 className="text-sm font-semibold">
                            Additional details
                        </h3>

                        <p className="mt-2 break-words text-sm leading-6 text-neutral-500">

                            {booking.description || "No additional details."}

                        </p>

                    </div>
                </div>

                <div className="shrink-0 pt-5">
                    <button
                        type="button"
                        onClick={onClose}
                        className="w-full cursor-pointer rounded-lg bg-[#18181B] py-3 text-sm font-medium text-white"
                    >
                        Close
                    </button>
                </div>

            </aside>

        </div>

    );
}
