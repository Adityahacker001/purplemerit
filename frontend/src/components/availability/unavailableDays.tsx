"use client";

import { useEffect, useState } from "react";
import { X, Loader2 } from "lucide-react";

import UnavailableDatesModal from "./UnavailableDatesModal";

import { availabilityService } from "@/services/availabilityService";

import type { UnavailableDate } from "@/types/availability";

export default function UnavailableDays() {

    const [dates, setDates] = useState<UnavailableDate[]>([]);
    const [showModal, setShowModal] = useState(false);
    const [loading, setLoading] = useState(true);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [error, setError] = useState("");

    useEffect(() => {

        const fetchDates = async () => {

            try {

                const response =
                    await availabilityService.getUnavailableDates();

                if (response.success) {
                    setDates(response.data);
                } else {
                    setError("Unable to load unavailable days.");
                }

            } catch {

                setError("Unable to load unavailable days.");

            } finally {

                setLoading(false);

            }
        };

        fetchDates();

    }, []);

    const handleDelete = async (id: number) => {

        setDeletingId(id);
        setError("");

        try {

            const response =
                await availabilityService.deleteUnavailableDates(id);

            if (response.success) {

                setDates(previous =>
                    previous.filter(date => date.id !== id)
                );

            } else {

                setError(response.message);

            }

        } catch {

            setError("Unable to remove unavailable days.");

        } finally {

            setDeletingId(null);

        }
    };

    const formatMonth = (date: string) => {

        return new Date(`${date}T00:00:00Z`)
            .toLocaleDateString("en-US", {
                month: "short",
                timeZone: "UTC"
            })
            .toUpperCase();
    };

    const formatRange = (start: string, end: string) => {

        const startDay = Number(start.slice(8, 10));
        const endDay = Number(end.slice(8, 10));

        if (start === end) {
            return `${startDay}`;
        }

        if (start.slice(0, 7) === end.slice(0, 7)) {
            return `${startDay}–${endDay}`;
        }

        return `${startDay}–${formatMonth(end)} ${endDay}`;
    };

    return (

        <section className="rounded-2xl border border-neutral-200 bg-white p-5">

            <h2 className="text-base font-semibold">
                Unavailable days
            </h2>

            <p className="mt-3 text-xs leading-5 text-neutral-500">
                No one can book you on these days.
                If your AI agent is on, it still takes brand calls.
            </p>

            <div className="my-4 space-y-2">

                {loading ? (

                    <div className="flex justify-center py-4">
                        <Loader2
                            size={20}
                            className="animate-spin text-neutral-400"
                        />
                    </div>

                ) : dates.length === 0 && !error ? (

                    <p className="rounded-lg bg-[#F3F4F7] p-3 text-center text-xs text-neutral-500">
                        No unavailable days added
                    </p>

                ) : (

                    dates.map(date => (

                        <div
                            key={date.id}
                            className="flex items-center gap-3 rounded-lg bg-[#F3F4F7] p-3"
                        >

                            <div className="min-w-[48px] text-center">

                                <p className="text-[10px] font-medium text-neutral-500">
                                    {formatMonth(date.startDate)}
                                </p>

                                <p className="text-sm font-semibold">
                                    {formatRange(
                                        date.startDate,
                                        date.endDate
                                    )}
                                </p>

                            </div>

                            <div className="min-w-0 flex-1">

                                <p className="truncate text-sm font-medium">
                                    {date.reason || "Unavailable"}
                                </p>

                                <p className="mt-0.5 text-xs text-neutral-500">
                                    Unavailable all day
                                </p>

                            </div>

                            <button
                                type="button"
                                aria-label="Remove unavailable dates"
                                disabled={deletingId !== null}
                                onClick={() => handleDelete(date.id)}
                                className="cursor-pointer text-neutral-400 hover:text-red-500 disabled:opacity-40"
                            >

                                {deletingId === date.id ? (
                                    <Loader2
                                        size={15}
                                        className="animate-spin"
                                    />
                                ) : (
                                    <X size={15} />
                                )}

                            </button>

                        </div>

                    ))

                )}

            </div>

            {error && (

                <p role="alert" className="mb-3 text-xs text-red-500">
                    {error}
                </p>

            )}

            <button
                type="button"
                onClick={() => setShowModal(true)}
                disabled={loading}
                className="w-full cursor-pointer rounded-lg border border-neutral-200 py-2.5 text-sm font-medium transition hover:bg-neutral-50 disabled:opacity-40"
            >
                Add unavailable days
            </button>

            {showModal && (

                <UnavailableDatesModal
                    onClose={() => setShowModal(false)}
                    onSuccess={date => {

                        setDates(previous =>
                            [...previous, date].sort((a, b) =>
                                a.startDate.localeCompare(b.startDate)
                            )
                        );

                        setShowModal(false);
                        setError("");

                    }}
                />

            )}

        </section>

    );
}