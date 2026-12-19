"use client";

import { useRouter } from "next/navigation";

import {
    ArrowUpRight,
    CalendarDays,
    Handshake
} from "lucide-react";

export default function BookingWelcome() {

    const router = useRouter();

    const handleSetup = () => {
        router.push("/dashboard/availability");
    };

    return (

        <div className="w-full">

            {/* Page heading */}
            <div className="mb-5">

                <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.8px]">
                    Bookings
                </h1>

                <p className="mt-1 text-[13px] text-[#71717A]">
                    Get booked for 1:1 calls by fans and brands.
                </p>

            </div>

            {/* Hero section */}
            <section className="relative isolate flex min-h-[380px] overflow-hidden rounded-[22px] bg-[#18181B] text-white">

                {/* Hero content */}
                <div className="relative z-10 flex w-full flex-col justify-center px-7 py-10 lg:w-[65%] lg:px-[52px] lg:py-[48px]">

                    <p className="mb-5 text-[11px] font-medium tracking-[2px] text-[#A1A1AA]">
                        BOOKINGS · 1:1 CALLS
                    </p>

                    <h2 className="text-[30px] font-semibold leading-[1.18] tracking-[-0.8px] xl:text-[36px]">

                        Get paid for your time,

                        <br className="hidden xl:block" />

                        {" "}and let brands come to you

                    </h2>

                    <p className="mt-5 max-w-[500px] text-[14px] leading-[1.7] text-[#C4C4CB]">

                        Fans book paid video or voice calls with you.
                        Brands book calls to talk collabs. You set the
                        hours and prices — and approve every request.

                    </p>

                    <button
                        type="button"
                        onClick={handleSetup}
                        className="mt-5 flex h-[46px] w-fit cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-white px-5 text-[13px] font-semibold text-[#18181B] transition hover:bg-neutral-200"
                    >

                        Set up bookings

                        <ArrowUpRight size={15} />

                    </button>

                    <p className="mt-4 text-[11px] text-[#92929C]">

                        Takes about 3 minutes. Nothing goes live
                        until you share your link.

                    </p>

                </div>

                {/* Hero illustration */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 right-0 hidden w-[40%] overflow-hidden lg:block"
                >

                    {/* Outer ring */}
                    <div className="absolute left-[60%] top-1/2 h-[400px] w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.06]" />

                    {/* Middle ring */}
                    <div className="absolute left-[60%] top-1/2 h-[280px] w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.08]" />

                    {/* Inner ring */}
                    <div className="absolute left-[60%] top-1/2 h-[165px] w-[165px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.10]" />

                    {/* Floating booking card */}
                    <div className="absolute left-[43%] top-[45%] w-[245px] -translate-x-1/2 -translate-y-1/2 rotate-[3deg] rounded-[16px] bg-white p-4 text-[#18181B] shadow-[0_15px_40px_rgba(0,0,0,0.25)]">

                        <div className="flex items-center gap-2">

                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F4F4F5] text-[11px] font-medium">
                                P
                            </div>

                            <div className="min-w-0 flex-1">

                                <p className="text-[12px] font-semibold">
                                    Priya Sharma
                                </p>

                                <p className="mt-0.5 whitespace-nowrap text-[9px] text-[#71717A]">
                                    Video · 30 min · Thu 4:00 PM
                                </p>

                            </div>

                            <p className="text-[12px] font-semibold">
                                ₹1,500
                            </p>

                        </div>

                        <div className="mt-3 grid grid-cols-2 gap-2">

                            <div className="flex h-8 items-center justify-center rounded-lg border border-[#E4E4E7] text-[11px] font-medium">
                                Decline
                            </div>

                            <div className="flex h-8 items-center justify-center rounded-lg bg-[#18181B] text-[11px] font-medium text-white">
                                Accept
                            </div>

                        </div>

                    </div>

                    {/* Floating notification */}
                    <div className="absolute left-[60%] top-[67%] flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-3 py-1.5 text-[10px] font-medium text-[#18181B] shadow-lg">

                        <Handshake size={12} strokeWidth={1.5} />

                        Nike wants a collab call

                    </div>

                </div>

            </section>

            {/* Get started section */}
            <section className="mt-[18px] overflow-hidden rounded-[20px] border border-[#E4E4E7] bg-white">

                {/* Section header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E4E7] px-6 py-[18px]">

                    <p className="text-[11px] font-medium tracking-[1.4px] text-[#71717A]">
                        GET STARTED · 2 STEPS + 2 OPTIONAL
                    </p>

                    <div className="flex items-center gap-2.5">

                        <div className="flex gap-1">

                            <div className="h-[4px] w-7 rounded-full bg-[#E4E4E7]" />

                            <div className="h-[4px] w-7 rounded-full bg-[#E4E4E7]" />

                        </div>

                        <span className="text-[11px] text-[#71717A]">
                            0 of 2 done
                        </span>

                    </div>

                </div>

                {/* Two-column setup cards */}
                <div className="grid grid-cols-1 md:grid-cols-2">

                    {/* Step 1 */}
                    <div className="border-b border-[#E4E4E7] px-6 py-6 md:border-b-0 md:border-r">

                        <div className="mb-3 flex h-7 w-7 items-center justify-center rounded-full bg-[#F4F4F5] text-[12px] font-semibold">
                            1
                        </div>

                        <h3 className="text-[16px] font-semibold tracking-[-0.2px]">
                            Set your hours & prices
                        </h3>

                        <p className="mt-2 text-[13px] leading-[1.7] text-[#71717A]">

                            Pick when people can book you and what each
                            call costs — all on one page.

                        </p>

                        <button
                            type="button"
                            onClick={handleSetup}
                            className="mt-5 flex h-8 w-fit cursor-pointer items-center gap-2 rounded-[8px] bg-[#18181B] px-3.5 text-[11px] font-medium text-white transition hover:bg-neutral-700"
                        >

                            <CalendarDays size={13} />

                            Set hours & prices

                        </button>

                    </div>

                    {/* Step 2 */}
                    <div className="px-6 py-6">

                        <div className="mb-3 flex h-7 w-7 items-center justify-center rounded-full bg-[#F4F4F5] text-[12px] font-semibold">
                            2
                        </div>

                        <div className="flex flex-wrap items-center gap-2">

                            <h3 className="text-[16px] font-semibold tracking-[-0.2px]">
                                Let AI take brand calls
                            </h3>

                            <span className="rounded-full bg-[#F4F4F5] px-2.5 py-1 text-[10px] text-[#52525B]">
                                Optional
                            </span>

                        </div>

                        <p className="mt-2 text-[13px] leading-[1.7] text-[#71717A]">

                            Your AI agent talks in your voice, finds out
                            budget and timeline, and sends you a summary.

                        </p>

                    </div>

                </div>

            </section>

        </div>

    );
}