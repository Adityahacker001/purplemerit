
"use client";

import { useState } from "react";
import {
    X,
    ChevronLeft,
    ChevronRight,
    CalendarDays,
    Loader2
} from "lucide-react";

import axios from "axios";

import { availabilityService } from "@/services/availabilityService";
import type { UnavailableDate } from "@/types/availability";

interface Props {
    onClose: () => void;
    onSuccess: (date: UnavailableDate) => void;
}

const weekdays = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

const displayDate = (value: string) => {
    return new Date(`${value}T00:00:00`)
        .toLocaleDateString("en-US", {
            weekday: "short",
            month: "short",
            day: "numeric"
        });
};

export default function UnavailableDatesModal({
    onClose,
    onSuccess
}: Props) {

    const [currentMonth, setCurrentMonth] = useState(
        () => new Date()
    );

    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [reason, setReason] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    const today = formatDate(new Date());

    const firstDay =
        (new Date(year, month, 1).getDay() + 6) % 7;

    const daysInMonth =
        new Date(year, month + 1, 0).getDate();

    const totalCells =
        Math.ceil((firstDay + daysInMonth) / 7) * 7;

    const calendarDays = Array.from(
        { length: totalCells },
        (_, index) => {

            const day = index - firstDay + 1;

            if (day < 1 || day > daysInMonth) {
                return null;
            }

            return day;
        }
    );

    const monthLabel = currentMonth.toLocaleDateString(
        "en-US",
        {
            month: "long",
            year: "numeric"
        }
    );

    const changeMonth = (direction: number) => {

        setCurrentMonth(
            new Date(year, month + direction, 1)
        );

    };

    // Select start and end dates

    const handleDateSelect = (day: number) => {

        if (loading) return;

        const selected = formatDate(
            new Date(year, month, day)
        );

        if (selected < today) return;

        setError("");

        if (!startDate || endDate) {

            setStartDate(selected);
            setEndDate("");

            return;
        }

        if (selected < startDate) {

            setEndDate(startDate);
            setStartDate(selected);

        } else {

            setEndDate(selected);

        }
    };

    // Calculate total selected days

    const finalEndDate = endDate || startDate;

    const totalDays = startDate
        ? Math.round(
            (
                Date.parse(finalEndDate) -
                Date.parse(startDate)
            ) / 86400000
        ) + 1
        : 0;

    // Save unavailable days

    const handleSubmit = async () => {

        if (!startDate || loading) return;

        setLoading(true);
        setError("");

        try {

            const response =
                await availabilityService.addUnavailableDates({
                    startDate,
                    endDate: finalEndDate,
                    reason: reason.trim()
                });

            if (!response.success) {

                setError(
                    response.message ||
                    "Unable to add unavailable days."
                );

                return;
            }

            onSuccess(response.data);

        } catch (err) {

            setError(
                axios.isAxiosError(err)
                    ? err.response?.data?.message ||
                      "Unable to add unavailable days."
                    : "Something went wrong."
            );

        } finally {

            setLoading(false);

        }
    };

    return (

        <div
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/40 p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]"
            onClick={() => {
                if (!loading) onClose();
            }}
        >

            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="unavailable-title"
                onClick={e => e.stopPropagation()}
                className="max-h-[calc(100dvh-2rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] w-full max-w-[440px] overflow-y-auto rounded-2xl bg-white p-4 text-[#18181B] shadow-2xl sm:p-6"
            >

                {/* Modal header */}

                <div className="flex items-center justify-between">

                    <h2
                        id="unavailable-title"
                        className="text-lg font-semibold tracking-tight"
                    >
                        Add unavailable days
                    </h2>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        aria-label="Close modal"
                        className="cursor-pointer text-neutral-400 transition hover:text-black"
                    >
                        <X size={18} />
                    </button>

                </div>

                <p className="mt-1 text-xs leading-5 text-neutral-500">
                    Pick the days you're not available.
                    No one can book you on these days.
                </p>

                {/* Calendar */}

                <div className="mt-5 rounded-xl border border-neutral-200 p-3">

                    {/* Calendar navigation */}

                    <div className="mb-4 flex items-center justify-between">

                        <button
                            type="button"
                            aria-label="Previous month"
                            disabled={loading}
                            onClick={() => changeMonth(-1)}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-100"
                        >
                            <ChevronLeft size={16} />
                        </button>

                        <h3 className="text-sm font-semibold">
                            {monthLabel}
                        </h3>

                        <button
                            type="button"
                            aria-label="Next month"
                            disabled={loading}
                            onClick={() => changeMonth(1)}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-100"
                        >
                            <ChevronRight size={16} />
                        </button>

                    </div>

                    {/* Weekday labels */}

                    <div className="mb-2 grid grid-cols-7">

                        {weekdays.map(day => (

                            <div
                                key={day}
                                className="py-1 text-center text-[11px] font-medium text-neutral-400"
                            >
                                {day}
                            </div>

                        ))}

                    </div>

                    {/* Calendar dates */}

                    <div className="grid grid-cols-7 gap-y-1">

                        {calendarDays.map((day, index) => {

                            if (day === null) {

                                return (
                                    <div
                                        key={`empty-${index}`}
                                        className="h-9"
                                    />
                                );
                            }

                            const value = formatDate(
                                new Date(year, month, day)
                            );

                            const isPast = value < today;

                            const isStart = value === startDate;
                            const isEnd = value === finalEndDate;

                            const isSelected =
                                isStart || isEnd;

                            const isInRange =
                                Boolean(startDate && endDate) &&
                                value > startDate &&
                                value < endDate;

                            const isToday = value === today;

                            return (

                                <button
                                    key={value}
                                    type="button"
                                    aria-label={displayDate(value)}
                                    aria-pressed={
                                        isSelected || isInRange
                                    }
                                    disabled={isPast || loading}
                                    onClick={() =>
                                        handleDateSelect(day)
                                    }
                                    className={`relative flex h-9 items-center justify-center text-xs font-medium transition

                                        ${isSelected
                                            ? "rounded-md bg-[#18181B] text-white"
                                            : isInRange
                                                ? "bg-neutral-200 text-neutral-900"
                                                : isPast
                                                    ? "cursor-not-allowed text-neutral-300"
                                                    : "cursor-pointer rounded-md text-neutral-700 hover:bg-neutral-100"
                                        }

                                        ${isToday && !isSelected && !isInRange
                                            ? "underline underline-offset-4"
                                            : ""
                                        }
                                    `}
                                >

                                    {day}

                                </button>

                            );

                        })}

                    </div>

                    <p className="mt-3 text-[10px] text-neutral-400">
                        Select a start and end date to block multiple days.
                    </p>

                </div>

                {/* Selected range summary */}

                {startDate && (

                    <div className="mt-3 flex items-center gap-2 rounded-lg bg-[#F4F4F5] px-3 py-3">

                        <CalendarDays
                            size={15}
                            className="shrink-0 text-neutral-600"
                        />

                        <span className="text-xs font-medium">

                            {displayDate(startDate)}

                            {finalEndDate !== startDate &&
                                ` – ${displayDate(finalEndDate)}`
                            }

                            {" · "}

                            {totalDays} {totalDays === 1 ? "day" : "days"} unavailable

                        </span>

                    </div>

                )}

                {/* Optional note */}

                <div className="mt-5">

                    <label
                        htmlFor="unavailable-note"
                        className="mb-2 block text-xs font-medium"
                    >
                        Note for yourself (optional)
                    </label>

                    <input
                        id="unavailable-note"
                        type="text"
                        value={reason}
                        onChange={e =>
                            setReason(e.target.value)
                        }
                        placeholder="e.g. Goa shoot"
                        maxLength={255}
                        disabled={loading}
                        className="h-10 w-full rounded-lg border border-neutral-200 px-3 text-sm outline-none transition placeholder:text-neutral-400 focus:border-neutral-500"
                    />

                </div>

                {/* Existing bookings information */}

                {startDate && (

                    <div className="mt-4 rounded-lg bg-[#FFF7ED] p-3">

                        <p className="text-xs leading-5 text-amber-800">
                            Blocking these dates applies to new
                            bookings only. Existing booked calls
                            will not be automatically cancelled.
                        </p>

                    </div>

                )}

                {/* API error */}

                {error && (

                    <div
                        role="alert"
                        className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-600"
                    >
                        {error}
                    </div>

                )}

                {/* Footer buttons */}

                <div className="sticky bottom-0 mt-5 flex items-center justify-end gap-2 bg-white pb-[env(safe-area-inset-bottom)] pt-2">

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        className="h-10 cursor-pointer rounded-lg border border-neutral-200 px-4 text-xs font-medium hover:bg-neutral-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={!startDate || loading}
                        className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#18181B] px-4 text-xs font-medium text-white transition hover:bg-neutral-700 disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-400"
                    >

                        {loading && (
                            <Loader2
                                size={14}
                                className="animate-spin"
                            />
                        )}

                        {loading
                            ? "Adding..."
                            : "Add unavailable days"
                        }

                    </button>

                </div>

            </div>

        </div>

    );
}
