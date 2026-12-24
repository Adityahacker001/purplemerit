"use client";

import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import type { DaySchedule } from "@/types/availability";

interface Props {
    schedule: DaySchedule[];
    sourceIndex: number;
    onClose: () => void;
    onCopy: (selectedDays: number[]) => void;
}

const formatTime = (time: string) => {
    const [hours, minutes] = time.split(":").map(Number);

    return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${
        hours >= 12 ? "PM" : "AM"
    }`;
};

export default function CopyHoursPopover({
    schedule,
    sourceIndex,
    onClose,
    onCopy
}: Props) {

    const [selectedDays, setSelectedDays] = useState<number[]>([]);
    const popoverRef = useRef<HTMLDivElement>(null);

    const source = schedule[sourceIndex];

    // Close when clicking outside
    useEffect(() => {

        const handleOutsideClick = (event: MouseEvent) => {
            if (
                popoverRef.current &&
                !popoverRef.current.contains(event.target as Node)
            ) {
                onClose();
            }
        };

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                onClose();
            }
        };

        document.addEventListener("mousedown", handleOutsideClick);
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
            document.removeEventListener("keydown", handleEscape);
        };

    }, [onClose]);

    const toggleDay = (index: number) => {

        setSelectedDays(previous =>
            previous.includes(index)
                ? previous.filter(day => day !== index)
                : [...previous, index]
        );

    };

    return (

        <div
            ref={popoverRef}
            className="absolute right-[-16px] top-full z-40 mt-2 w-[min(290px,calc(100vw-32px))] rounded-xl border border-neutral-200 bg-white p-4 shadow-xl md:right-0"
        >

            {/* Heading */}

            <h3 className="text-sm font-semibold text-neutral-900">
                Copy {source.day}'s hours to
            </h3>

            {/* Source day hours */}

            <p className="mt-1 text-xs leading-5 text-neutral-500">
                {source.slots.map(slot =>
                    `${formatTime(slot.startTime)} – ${formatTime(slot.endTime)}`
                ).join(", ")}
            </p>

            {/* Day selection */}

            <div className="mt-4 space-y-1">

                {schedule.map((day, index) => {

                    if (index === sourceIndex) return null;

                    const isSelected = selectedDays.includes(index);

                    return (

                        <button
                            key={day.day}
                            type="button"
                            role="checkbox"
                            aria-checked={isSelected}
                            onClick={() => toggleDay(index)}
                            className="flex w-full cursor-pointer items-center gap-3 rounded-md px-1 py-2 text-left hover:bg-neutral-50"
                        >

                            <span
                                className={`flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded border ${
                                    isSelected
                                        ? "border-[#18181B] bg-[#18181B] text-white"
                                        : "border-neutral-300 bg-white"
                                }`}
                            >

                                {isSelected && <Check size={12} />}

                            </span>

                            <span className="text-sm text-neutral-800">
                                {day.day}
                            </span>

                            {!day.isAvailable && (

                                <span className="ml-auto text-[11px] text-neutral-400">
                                    Turns it on
                                </span>

                            )}

                        </button>

                    );

                })}

            </div>

            {/* Information */}

            <p className="mt-3 border-t border-neutral-100 pt-3 text-xs leading-5 text-neutral-500">
                Replaces the hours on the days you pick.
            </p>

            {/* Footer */}

            <div className="mt-4 flex justify-end gap-2">

                <button
                    type="button"
                    onClick={onClose}
                    className="h-9 cursor-pointer rounded-lg border border-neutral-200 px-4 text-xs font-medium hover:bg-neutral-50"
                >
                    Cancel
                </button>

                <button
                    type="button"
                    disabled={selectedDays.length === 0}
                    onClick={() => onCopy(selectedDays)}
                    className="h-9 cursor-pointer rounded-lg bg-[#18181B] px-4 text-xs font-medium text-white hover:bg-neutral-700 disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-400"
                >
                    Copy to {selectedDays.length}{" "}
                    {selectedDays.length === 1 ? "day" : "days"}
                </button>

            </div>

        </div>

    );
}