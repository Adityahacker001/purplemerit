
"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

interface Props {
    value: string;
    onChange: (value: string) => void;
    isDisabled?: (time: string) => boolean;
}

export const formatTime = (time: string) => {
    const [hours, minutes] = time.split(":").map(Number);

    return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${
        hours >= 12 ? "PM" : "AM"
    }`;
};

const timeOptions = Array.from({ length: 48 }, (_, index) => {

    const hours = Math.floor(index / 2);
    const minutes = index % 2 === 0 ? "00" : "30";

    return `${String(hours).padStart(2, "0")}:${minutes}`;

});

export default function TimePicker({
    value,
    onChange,
    isDisabled
}: Props) {

    const [open, setOpen] = useState(false);

    const containerRef = useRef<HTMLDivElement>(null);
    const selectedRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {

        const handleOutsideClick = (event: MouseEvent) => {

            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setOpen(false);
            }

        };

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") setOpen(false);
        };

        document.addEventListener("mousedown", handleOutsideClick);
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
            document.removeEventListener("keydown", handleEscape);
        };

    }, []);

    useEffect(() => {

        if (open) {
            selectedRef.current?.scrollIntoView({
                block: "center",
                behavior: "instant"
            });
        }

    }, [open]);

    return (

        <div ref={containerRef} className="relative">

            {/* Time selector */}

            <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpen(previous => !previous)}
                className={`flex h-8 min-w-[94px] cursor-pointer items-center justify-between gap-2 rounded-md border bg-white px-2.5 text-xs font-medium whitespace-nowrap ${
                    open
                        ? "border-black ring-1 ring-black/10"
                        : "border-neutral-200 hover:border-neutral-400"
                }`}
            >

                {formatTime(value)}

                <ChevronDown
                    size={12}
                    className="text-neutral-400"
                />

            </button>

            {/* Time dropdown */}

            {open && (

                <div className="absolute left-0 top-full z-50 mt-2 w-[190px] overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-xl">

                    <div className="max-h-[210px] overflow-y-auto p-1">

                        {timeOptions.map(time => {

                            const selected = time === value;
                            const disabled = Boolean(isDisabled?.(time));

                            return (

                                <button
                                    key={time}
                                    ref={selected ? selectedRef : undefined}
                                    type="button"
                                    disabled={disabled}
                                    onClick={() => {
                                        onChange(time);
                                        setOpen(false);
                                    }}
                                    className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-xs transition ${
                                        disabled
                                            ? "cursor-not-allowed text-neutral-300"
                                            : selected
                                                ? "cursor-pointer bg-[#F1F1EF] font-semibold text-black"
                                                : "cursor-pointer text-neutral-700 hover:bg-neutral-100"
                                    }`}
                                >

                                    <span>{formatTime(time)}</span>

                                    {disabled ? (

                                        <span className="text-[10px] text-neutral-300">
                                            In use
                                        </span>

                                    ) : selected ? (

                                        <Check
                                            size={13}
                                            className="text-neutral-600"
                                        />

                                    ) : null}

                                </button>

                            );

                        })}

                    </div>

                    {/* Footer information */}

                    <div className="border-t border-neutral-100 px-3 py-2">

                        <p className="text-[10px] leading-4 text-neutral-400">
                            Times already in your hours are greyed out.
                        </p>

                    </div>

                </div>

            )}

        </div>

    );

}
