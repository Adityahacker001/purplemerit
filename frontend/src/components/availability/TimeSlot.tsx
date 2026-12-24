
"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";

import TimePicker, { formatTime } from "./TimePicker";

import type {
    TimeSlot as TimeSlotType
} from "@/types/availability";

interface Props {
    slot: TimeSlotType;
    otherSlots: TimeSlotType[];
    onChange: (slot: TimeSlotType) => void;
    onRemove: () => void;
    onCancel?: () => void;
    initiallyEditing?: boolean;
}

const toMinutes = (time: string) => {
    const [hours, minutes] = time.split(":").map(Number);
    return hours * 60 + minutes;
};

export default function TimeSlot({
    slot,
    otherSlots,
    onChange,
    onRemove,
    onCancel,
    initiallyEditing = false
}: Props) {

    const [editing, setEditing] = useState(initiallyEditing);
    const [startTime, setStartTime] = useState(slot.startTime);
    const [endTime, setEndTime] = useState(slot.endTime);
    const [error, setError] = useState("");

    // Check overlapping time slots

    const overlaps = (start: string, end: string) => {

        return otherSlots.some(other =>

            toMinutes(start) < toMinutes(other.endTime) &&
            toMinutes(end) > toMinutes(other.startTime)

        );

    };

    // Disable invalid start times

    const isStartDisabled = (time: string) => {

        const minutes = toMinutes(time);

        return (
            minutes >= toMinutes(endTime) ||
            overlaps(time, endTime)
        );

    };

    // Disable invalid end times

    const isEndDisabled = (time: string) => {

        const minutes = toMinutes(time);

        return (
            minutes <= toMinutes(startTime) ||
            overlaps(startTime, time)
        );

    };

    // Confirm time slot

    const handleSave = () => {

        if (toMinutes(startTime) >= toMinutes(endTime)) {
            setError("End time must be after start time.");
            return;
        }

        if (overlaps(startTime, endTime)) {
            setError("This time overlaps existing hours.");
            return;
        }

        onChange({
            startTime,
            endTime
        });

        setError("");
        setEditing(false);

    };

    // Cancel editing or discard a new time slot

    const handleCancel = () => {

        setStartTime(slot.startTime);
        setEndTime(slot.endTime);
        setError("");
        setEditing(false);

        onCancel?.();

    };

    // Compact time range card

    if (!editing) {

        return (

            <button
                type="button"
                onClick={() => {
                    setStartTime(slot.startTime);
                    setEndTime(slot.endTime);
                    setError("");
                    setEditing(true);
                }}
                className="cursor-pointer rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs font-medium whitespace-nowrap transition hover:border-neutral-400 hover:bg-neutral-50"
            >

                {formatTime(slot.startTime)} – {formatTime(slot.endTime)}

            </button>

        );

    }

    // Editing mode

    return (

        <div className="flex min-w-0 max-w-full flex-col gap-1">

            <div className="flex max-w-full flex-wrap items-center gap-1.5 rounded-lg bg-[#F5F5F4] p-1">

                {/* Start time picker */}

                <TimePicker
                    value={startTime}
                    isDisabled={isStartDisabled}
                    onChange={value => {
                        setStartTime(value);
                        setError("");
                    }}
                />

                <span className="text-xs text-neutral-400">
                    –
                </span>

                {/* End time picker */}

                <TimePicker
                    value={endTime}
                    isDisabled={isEndDisabled}
                    onChange={value => {
                        setEndTime(value);
                        setError("");
                    }}
                />

                {/* Confirm button */}

                <button
                    type="button"
                    aria-label="Confirm time slot"
                    title="Confirm time slot"
                    onClick={handleSave}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md bg-[#18181B] text-white hover:bg-neutral-700"
                >

                    <Check size={15} />

                </button>

                {/* Cancel button */}

                <button
                    type="button"
                    aria-label="Cancel editing"
                    title="Cancel editing"
                    onClick={handleCancel}
                    className="flex h-8 w-7 cursor-pointer items-center justify-center rounded-md text-neutral-400 hover:bg-neutral-200"
                >

                    <X size={14} />

                </button>

                {/* Remove slot */}

                <button
                    type="button"
                    onClick={onRemove}
                    className="cursor-pointer px-1 text-[10px] text-neutral-400 hover:text-red-500"
                >
                    Remove
                </button>

            </div>

            {/* Validation error */}

            {error && (

                <p
                    role="alert"
                    className="text-[11px] text-red-500"
                >
                    {error}
                </p>

            )}

        </div>

    );

}
