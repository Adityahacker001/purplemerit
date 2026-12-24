
"use client";

import { useState } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";

import type { Booking } from "@/types/booking";

interface Props {
    booking: Booking;
    mode: "decline" | "cancel";
    busy: boolean;
    error?: string;
    onClose: () => void;
    onConfirm: (reason: string) => void;
}

export default function CancelBookingModal({
    booking,
    mode,
    busy,
    error,
    onClose,
    onConfirm
}: Props) {

    const [reason, setReason] = useState("");

    const isDecline = mode === "decline";

    return (

        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/40 p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]">

            <div
                role="dialog"
                aria-modal="true"
                aria-label={isDecline ? "Decline request" : "Cancel booking"}
                className="max-h-[calc(100dvh-2rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] w-full max-w-[420px] overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
            >

                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-red-600">

                    <AlertTriangle size={21} />

                </div>

                <h2 className="mt-4 text-lg font-semibold">

                    {isDecline
                        ? "Decline this request?"
                        : "Cancel this booking?"}

                </h2>

                <p className="mt-2 text-sm leading-6 text-neutral-500">

                    {isDecline
                        ? "You are declining the call request from "
                        : "You are cancelling the scheduled call with "}

                    <strong className="break-words">{booking.customer_name}</strong>.

                    This action cannot be undone.

                </p>

                {booking.payment_status === "paid" && (

                    <div className="mt-4 rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-800">

                        This booking has been paid for. Its payment
                        status will be marked as refund pending.

                    </div>

                )}

                <label
                    htmlFor="booking-reason"
                    className="mt-5 block text-xs font-medium"
                >
                    Reason (optional)
                </label>

                <textarea
                    id="booking-reason"
                    value={reason}
                    maxLength={1000}
                    disabled={busy}
                    onChange={event => setReason(event.target.value)}
                    placeholder="Add a reason..."
                    rows={3}
                    className="mt-2 w-full resize-none rounded-lg border border-neutral-200 p-3 text-sm outline-none focus:border-neutral-500"
                />

                {error && (

                    <p role="alert" className="mt-3 text-xs text-red-600">
                        {error}
                    </p>

                )}

                <div className="mt-5 grid grid-cols-1 gap-3 min-[380px]:grid-cols-2">

                    <button
                        type="button"
                        disabled={busy}
                        onClick={onClose}
                        className="cursor-pointer rounded-lg border border-neutral-200 py-3 text-xs font-medium disabled:opacity-50"
                    >
                        Go back
                    </button>

                    <button
                        type="button"
                        disabled={busy}
                        onClick={() => onConfirm(reason.trim())}
                        className="flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-red-600 py-3 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
                    >

                        {busy && (
                            <Loader2 size={14} className="animate-spin" />
                        )}

                        {busy
                            ? "Processing..."
                            : isDecline
                                ? "Decline request"
                                : "Cancel booking"}

                    </button>

                </div>

            </div>

        </div>

    );
}
