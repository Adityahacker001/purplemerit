"use client";

import type { BookingSettings } from "@/types/availability";

interface Props {
    settings: BookingSettings;
    onChange: (settings: BookingSettings) => void;
}

export default function BookingRules({
    settings,
    onChange
}: Props) {

    const rules = [
        {
            label: "Break between calls",
            key: "break_between_calls",
            options: [0, 5, 10, 15, 30, 60],
            suffix: " min"
        },
        {
            label: "Notice before a booking",
            key: "minimum_notice_hours",
            options: [1, 2, 4, 12, 24, 48, 72],
            suffix: " hours"
        },
        {
            label: "Book up to",
            key: "booking_window_days",
            options: [7, 14, 30, 60, 90],
            suffix: " days ahead"
        }
    ] as const;

    return (

        <section className="rounded-2xl border border-neutral-200 bg-white p-5">

            <h2 className="text-base font-semibold">
                Booking rules
            </h2>

            <p className="mt-3 text-xs leading-5 text-neutral-500">
                Recommended settings — most creators keep these.
            </p>

            <div className="mt-4 space-y-5">

                {rules.map(rule => (

                    <div
                        key={rule.key}
                        className="flex items-center justify-between gap-2"
                    >

                        <label
                            htmlFor={rule.key}
                            className="text-sm text-neutral-700"
                        >
                            {rule.label}
                        </label>

                        <select
                            id={rule.key}
                            value={settings[rule.key]}
                            onChange={e =>
                                onChange({
                                    ...settings,
                                    [rule.key]: Number(e.target.value)
                                })
                            }
                            className="max-w-[145px] cursor-pointer rounded-md bg-[#F3F4F7] px-2 py-2 text-xs font-medium outline-none"
                        >

                            {rule.options.map(option => (

                                <option
                                    key={option}
                                    value={option}
                                >
                                    {option}{rule.suffix}
                                </option>

                            ))}

                        </select>

                    </div>

                ))}

            </div>

            <button
                type="button"
                onClick={() =>
                    onChange({
                        ...settings,
                        break_between_calls: 15,
                        minimum_notice_hours: 24,
                        booking_window_days: 30
                    })
                }
                className="mt-5 cursor-pointer text-xs font-semibold hover:underline"
            >
                Reset to recommended
            </button>

        </section>

    );
}