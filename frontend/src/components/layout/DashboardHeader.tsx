"use client";

import { Bell, CircleUserRound } from "lucide-react";
import { usePathname } from "next/navigation";

export default function DashboardHeader() {

    const pathname = usePathname();

    const title = pathname.includes("availability")
        ? "Availability & Pricing"
        : pathname.includes("bookings")
            ? "Bookings"
            : "Home";

    return (
        <header className="flex h-[72px] shrink-0 items-center justify-between border-b border-neutral-200 bg-white px-6 lg:px-9">

            <h1 className="text-lg font-semibold tracking-tight">
                {title}
            </h1>

            <div className="flex items-center gap-5">

                <button
                    type="button"
                    disabled
                    title="Notifications coming soon"
                    aria-label="Notifications"
                    className="rounded-full p-2 text-neutral-500"
                >
                    <Bell size={21} strokeWidth={1.7} />
                </button>

                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-100">

                    <CircleUserRound
                        size={23}
                        strokeWidth={1.5}
                    />

                </div>

            </div>

        </header>
    );
}