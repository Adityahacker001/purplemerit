"use client";

import { useRouter } from "next/navigation";
import { CalendarDays, ArrowUpRight } from "lucide-react";

export default function DashboardPage() {
    const router = useRouter();

    return (
        <div className="w-full min-w-0 px-4 py-6 sm:px-6 sm:py-8 lg:px-10 2xl:px-12">

            <header>
                <h1 className="text-[30px] font-semibold tracking-tight">
                    Home
                </h1>

                <p className="mt-1 text-sm text-neutral-500">
                    Welcome to your creator dashboard.
                </p>
            </header>

            <section className="mt-8 min-w-0 rounded-2xl border border-neutral-200 bg-white p-4 sm:p-6">

                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-neutral-100">
                    <CalendarDays size={24} />
                </div>

                <h2 className="mt-4 text-lg font-semibold">
                    Manage your bookings
                </h2>

                <p className="mt-2 text-sm text-neutral-500">
                    View call requests, upcoming calls and manage
                    your availability.
                </p>

                <button
                    onClick={() => router.push("/dashboard/bookings")}
                    className="mt-5 flex min-h-11 cursor-pointer items-center gap-2 rounded-lg bg-[#18181B] px-5 py-3 text-sm font-medium text-white"
                >
                    Go to bookings
                    <ArrowUpRight size={16} />
                </button>

            </section>

        </div>
    );
}