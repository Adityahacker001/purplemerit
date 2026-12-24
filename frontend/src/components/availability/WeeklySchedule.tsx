"use client";

import { useState } from "react";
import { Plus, Check, Shield } from "lucide-react";
import CopyHoursPopover from "./CopyHoursPopover";

import type {
    DaySchedule,
    TimeSlot
} from "@/types/availability";
import TimeSlotEditor from "./TimeSlot";

interface Props {
    schedule: DaySchedule[];
    onChange: (schedule: DaySchedule[]) => void;
}

export default function WeeklySchedule({
    schedule,
    onChange
}: Props) {

    const [copyIndex, setCopyIndex] = useState<number | null>(null);

    const [draft, setDraft] = useState<{ dayIndex: number; slot: TimeSlot } | null>(null);

    const toMinutes = (time: string) => {
        const [h, m] = time.split(":").map(Number);
        return h * 60 + m;
    };

    const toTime = (minutes: number) =>
        `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

    const findFreeSlot = (slots: TimeSlot[]): TimeSlot | null => {
        const latest = Math.max(0, ...slots.map(slot => toMinutes(slot.endTime)));
        const preferred = Math.ceil(latest / 30) * 30;
        const starts = Array.from({ length: 47 }, (_, i) => i * 30);
        const ordered = [...starts.filter(t => t >= preferred), ...starts.filter(t => t < preferred)];
        for (const duration of [60, 30]) {
            for (const start of ordered) {
                const end = start + duration;
                if (end > 1410) continue;
                if (!slots.some(slot => start < toMinutes(slot.endTime) && end > toMinutes(slot.startTime))) {
                    return { startTime: toTime(start), endTime: toTime(end) };
                }
            }
        }
        return null;
    };

    // Update a specific day

    const updateDay = (
        index: number,
        changes: Partial<DaySchedule>
    ) => {

        onChange(
            schedule.map((day, i) =>
                i === index ? { ...day, ...changes } : day
            )
        );

    };

    // Enable or disable a day

    const toggleDay = (index: number) => {

        const day = schedule[index];

        setCopyIndex(null);
        setDraft(null);

        updateDay(index, {
            isAvailable: !day.isAvailable,
            slots: day.slots.length
                ? day.slots
                : [{ startTime: "10:00", endTime: "18:00" }]
        });

    };

    // Update start or end time

    const updateSlot = (dayIndex: number, slotIndex: number, updatedSlot: TimeSlot) => {
        updateDay(dayIndex, {
            slots: schedule[dayIndex].slots.map((slot, i) => i === slotIndex ? updatedSlot : slot)
        });
    };

    // Open an editor for a free slot without saving it yet
    const addSlot = (dayIndex: number) => {
        const slot = findFreeSlot(schedule[dayIndex].slots);
        if (!slot) return;
        setCopyIndex(null);
        setDraft({ dayIndex, slot });
    };

    // Remove a time slot

    const removeSlot = (
        dayIndex: number,
        slotIndex: number
    ) => {

        const slots = schedule[dayIndex].slots.filter(
            (_, i) => i !== slotIndex
        );

        updateDay(dayIndex, {
            slots,
            isAvailable: slots.length > 0
        });

        if (slots.length === 0) {
            setCopyIndex(null);
        }

    };

    // Copy working hours to selected days

    const applyCopy = (selectedDays: number[]) => {

        if (copyIndex === null) return;

        const source = schedule[copyIndex];

        if (!source.isAvailable || !source.slots.length) {
            setCopyIndex(null);
            return;
        }

        onChange(
            schedule.map((day, index) =>
                selectedDays.includes(index) &&
                index !== copyIndex
                    ? {
                        ...day,
                        isAvailable: true,
                        slots: source.slots.map(slot => ({
                            ...slot
                        }))
                    }
                    : day
            )
        );

        setCopyIndex(null);

    };

    return (

        <section className="min-w-0 rounded-2xl border border-neutral-200 bg-white p-4 sm:p-6">

            {/* Section heading */}

            <h2 className="text-lg font-semibold">
                Weekly hours
            </h2>

            <p className="mt-2 text-sm leading-6 text-neutral-500">
                Set when you're free. Fans and brands book from
                these hours — you approve every request.
                Brand calls follow your AI agent's hours while it's on.
            </p>

            {/* Weekly schedule */}

            <div className="mt-5">

                {schedule.map((day, dayIndex) => (

                    <div
                        key={day.day}
                        className="relative flex flex-wrap items-start gap-3 border-b border-neutral-200 py-4 last:border-b-0"
                    >

                        {/* Day selection checkbox */}

                        <button
                            type="button"
                            role="checkbox"
                            aria-checked={Boolean(day.isAvailable)}
                            aria-label={`Enable ${day.day}`}
                            onClick={() => toggleDay(dayIndex)}
                            className={`mt-2 flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-md border ${
                                day.isAvailable
                                    ? "border-[#18181B] bg-[#18181B] text-white"
                                    : "border-neutral-300 bg-white"
                            }`}
                        >

                            {day.isAvailable && (
                                <Check size={13} />
                            )}

                        </button>

                        {/* Day name */}

                        <span
                            className={`mt-2 w-[90px] shrink-0 text-sm font-medium ${
                                day.isAvailable
                                    ? "text-neutral-900"
                                    : "text-neutral-400"
                            }`}
                        >
                            {day.day}
                        </span>

                        {/* Time slots */}

                        <div className="flex min-w-0 flex-1 basis-full flex-wrap items-center gap-2 md:basis-auto">

                            {day.isAvailable ? (

                                <>

                                    {day.slots.map((slot, slotIndex) => (
                                        <TimeSlotEditor
                                            key={`${slotIndex}-${slot.startTime}-${slot.endTime}`}
                                            slot={slot}
                                            otherSlots={day.slots.filter((_, i) => i !== slotIndex)}
                                            onChange={updatedSlot => updateSlot(dayIndex, slotIndex, updatedSlot)}
                                            onRemove={() => removeSlot(dayIndex, slotIndex)}
                                        />
                                    ))}

                                    {draft?.dayIndex === dayIndex && (
                                        <TimeSlotEditor
                                            key={`draft-${dayIndex}`}
                                            slot={draft.slot}
                                            otherSlots={day.slots}
                                            initiallyEditing
                                            onCancel={() => setDraft(null)}
                                            onRemove={() => setDraft(null)}
                                            onChange={slot => {
                                                updateDay(dayIndex, { slots: [...day.slots, slot] });
                                                setDraft(null);
                                            }}
                                        />
                                    )}

                                    {/* Add time slot */}

                                    <button
                                        type="button"
                                        aria-label="Add time slot"
                                        onClick={() => addSlot(dayIndex)}
                                        disabled={Boolean(draft) || day.slots.length >= 24 || !findFreeSlot(day.slots)}
                                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-neutral-200 hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        <Plus size={15} />
                                    </button>

                                </>

                            ) : (

                                <span className="mt-2 text-sm text-neutral-400">
                                    Unavailable
                                </span>

                            )}

                        </div>

                        {/* Copy hours button */}

                        <div className="relative ml-auto shrink-0 md:ml-0">

                            <button
                                type="button"
                                disabled={
                                    !day.isAvailable ||
                                    !day.slots.length || Boolean(draft)
                                }
                                aria-expanded={copyIndex === dayIndex}
                                onMouseDown={e => {
                                    if (copyIndex === dayIndex) {
                                        e.stopPropagation();
                                    }
                                }}
                                onClick={() =>
                                    setCopyIndex(
                                        copyIndex === dayIndex
                                            ? null
                                            : dayIndex
                                    )
                                }
                                className="mt-2 cursor-pointer text-xs font-medium text-neutral-500 hover:text-black disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Copy
                            </button>

                            {/* New Copy Hours Popover */}

                            {copyIndex === dayIndex && (

                                <CopyHoursPopover
                                    schedule={schedule}
                                    sourceIndex={dayIndex}
                                    onClose={() => setCopyIndex(null)}
                                    onCopy={applyCopy}
                                />

                            )}

                        </div>

                    </div>

                ))}

            </div>

            {/* Information box */}

            <div className="mt-5 flex items-start gap-3 rounded-lg bg-[#F3F4F7] p-4">

                <Shield
                    size={16}
                    className="mt-0.5 shrink-0 text-neutral-600"
                />

                <p className="text-xs leading-5 text-neutral-600">
                    Changes to your hours only apply to new
                    bookings — calls already booked won't change.
                    Every request needs your approval, and unanswered
                    requests expire after 48h or 2h before the call.
                </p>

            </div>

        </section>

    );

}
