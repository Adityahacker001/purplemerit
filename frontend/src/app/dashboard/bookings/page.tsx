"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
    ArrowUpRight,
    CalendarDays,
    Handshake,
    Loader2
} from "lucide-react";

import BookingDashboard from "@/components/bookings/BookingDashboard";

import { availabilityService } from "@/services/availabilityService";

export default function BookingsPage() {

    const router = useRouter();

    const [isConfigured, setIsConfigured] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const checkAvailability = async () => {

        setLoading(true);
        setError("");

        try {

            const response =
                await availabilityService.getAvailability();

            if (!response.success) {
                throw new Error("Unable to load availability.");
            }

            const configured =
                response.data.settings.is_availability_configured;

            setIsConfigured(
                configured === true || Number(configured) === 1
            );

        } catch (error) {

            console.error("Availability check failed:", error);

            setError("Unable to load bookings. Please try again.");

        } finally {

            setLoading(false);

        }
    };

    useEffect(() => {

        void checkAvailability();

    }, []);

    const handleSetup = () => {
        router.push("/dashboard/availability");
    };

    // Loading screen

    if (loading) {

        return (
            <div className="flex min-h-[80vh] flex-col items-center justify-center gap-3">

                <Loader2
                    size={30}
                    className="animate-spin text-neutral-500"
                />

                <p className="text-sm text-neutral-500">
                    Loading bookings...
                </p>

            </div>
        );
    }

    // Error screen

    if (error) {

        return (
            <div className="flex min-h-[80vh] flex-col items-center justify-center gap-4">

                <p className="text-sm text-red-600">
                    {error}
                </p>

                <button
                    onClick={() => void checkAvailability()}
                    className="cursor-pointer rounded-lg bg-black px-5 py-2.5 text-sm text-white"
                >
                    Try again
                </button>

            </div>
        );
    }

    // Show booking dashboard for configured users

    if (isConfigured) {
        return <BookingDashboard />;
    }

    // Show existing welcome UI for new users

    return (

        <div className="w-full min-w-0 px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10 2xl:px-12">

            {/* ================= PAGE HEADING ================= */}

            <div className="mb-5">

                <h1 className="text-[32px] font-semibold leading-tight tracking-[-0.7px] text-[#18181B]">
                    Bookings
                </h1>

                <p className="mt-1.5 text-[15px] text-[#71717A]">
                    Get booked for 1:1 calls by fans and brands.
                </p>

            </div>

            {/* ================= HERO SECTION ================= */}

            <section className="relative isolate flex min-h-[440px] min-w-0 overflow-hidden rounded-[24px] bg-[#18181B] text-white">

                {/* Left side content */}

                <div className="relative z-10 flex w-full min-w-0 flex-col justify-center px-5 py-9 sm:px-8 sm:py-12 xl:w-[60%] xl:px-[56px] xl:py-[52px]">

                    <p className="mb-6 text-[13px] font-medium tracking-[2.2px] text-[#A1A1AA]">
                        BOOKINGS · 1:1 CALLS
                    </p>

                    <h2 className="text-2xl font-semibold leading-[1.16] tracking-[-1px] sm:text-[32px] xl:text-[38px] 2xl:text-[44px]">

                        Get paid for your time,

                        <br className="hidden xl:block" />

                        {" "}and let brands come to you

                    </h2>

                    <p className="mt-6 max-w-[620px] text-[16px] leading-[1.75] text-[#C4C4CB]">

                        Fans book paid video or voice calls with you.
                        Brands book calls to talk collabs. You set the
                        hours and prices — and approve every request.

                    </p>

                    {/* Setup button */}

                    <button
                        type="button"
                        onClick={handleSetup}
                        className="mt-6 flex min-h-[48px] w-fit cursor-pointer items-center justify-center gap-3 rounded-[12px] bg-white px-6 text-[15px] font-semibold text-[#18181B] transition hover:bg-neutral-200"
                    >

                        Set up bookings

                        <ArrowUpRight
                            size={18}
                            strokeWidth={1.8}
                        />

                    </button>

                    <p className="mt-5 text-[13px] leading-relaxed text-[#92929C]">

                        Takes about 3 minutes. Nothing goes live
                        until you share your link.

                    </p>

                </div>

                {/* ================= HERO ILLUSTRATION ================= */}

                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 right-0 hidden w-[40%] overflow-hidden xl:block"
                >

                    {/* Outer circle */}

                    <div className="absolute left-[60%] top-1/2 h-[480px] w-[480px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.06]" />

                    {/* Middle circle */}

                    <div className="absolute left-[60%] top-1/2 h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.08]" />

                    {/* Inner circle */}

                    <div className="absolute left-[60%] top-1/2 h-[210px] w-[210px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.10]" />

                    {/* Floating booking request card */}

                    <div className="absolute left-[48%] top-[45%] w-[260px] 2xl:w-[320px] -translate-x-1/2 -translate-y-1/2 rotate-[3deg] rounded-[18px] bg-white p-4 2xl:p-5 text-[#18181B] shadow-[0_15px_40px_rgba(0,0,0,0.25)]">

                        {/* Booking details */}

                        <div className="flex items-center gap-2">

                            {/* Customer avatar */}

                            <div className="flex h-8 w-8 2xl:h-9 2xl:w-9 shrink-0 items-center justify-center rounded-full bg-[#F4F4F5] text-[13px] font-medium">
                                P
                            </div>

                            {/* Customer information */}

                            <div className="min-w-0 flex-1">

                                <p className="text-[14px] font-semibold">
                                    Priya Sharma
                                </p>

                                <p className="mt-1 text-[10px] 2xl:text-[13px] text-[#71717A]">
                                    Video · 30 min · Thu 4:00 PM
                                </p>

                            </div>

                            {/* Booking price */}

                            <p className="shrink-0 text-[14px] font-semibold">
                                ₹1,500
                            </p>

                        </div>

                        {/* Decorative accept and decline buttons */}

                        <div className="mt-4 grid grid-cols-2 gap-2">

                            <div className="flex h-10 items-center justify-center rounded-[10px] border border-[#E4E4E7] text-[13px] font-medium">
                                Decline
                            </div>

                            <div className="flex h-10 items-center justify-center rounded-[10px] bg-[#18181B] text-[13px] font-medium text-white">
                                Accept
                            </div>

                        </div>

                    </div>

                    {/* Floating brand notification */}

                    <div className="absolute left-[60%] top-[72%] flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-white px-4 py-2 text-[12px] font-medium text-[#18181B] shadow-lg">

                        <Handshake
                            size={15}
                            strokeWidth={1.5}
                        />

                        Nike wants a collab call

                    </div>

                </div>

            </section>

            {/* ================= GET STARTED SECTION ================= */}

            <section className="mt-5 overflow-hidden rounded-[22px] border border-[#E4E4E7] bg-white">

                {/* Section header */}

                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E4E7] px-5 py-5 sm:px-7">

                    <p className="text-[13px] font-medium tracking-[1.4px] text-[#71717A]">
                        GET STARTED · 2 STEPS + 2 OPTIONAL
                    </p>

                    {/* Progress indicator */}

                    <div className="flex items-center gap-2.5">

                        <div className="flex gap-1">

                            <div className="h-[4px] w-7 rounded-full bg-[#E4E4E7]" />

                            <div className="h-[4px] w-7 rounded-full bg-[#E4E4E7]" />

                        </div>

                        <span className="text-[13px] text-[#71717A]">
                            0 of 2 done
                        </span>

                    </div>

                </div>

                {/* Two column layout */}

                <div className="grid grid-cols-1 md:grid-cols-2">

                    {/* ================= STEP 1 ================= */}

                    <div className="min-h-[200px] border-b border-[#E4E4E7] p-5 sm:p-7 md:border-b-0 md:border-r">

                        {/* Step number */}

                        <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#F4F4F5] text-[14px] font-semibold text-[#18181B]">
                            1
                        </div>

                        <h3 className="text-[18px] font-semibold tracking-[-0.2px] text-[#18181B]">
                            Set your hours & prices
                        </h3>

                        <p className="mt-3 text-[15px] leading-[1.7] text-[#71717A]">

                            Pick when people can book you and what each
                            call costs — all on one page.

                        </p>

                        {/* Hours and pricing button */}

                        <button
                            type="button"
                            onClick={handleSetup}
                            className="mt-5 flex h-10 w-fit cursor-pointer items-center gap-2 rounded-[9px] bg-[#18181B] px-4 text-[13px] font-medium text-white transition hover:bg-neutral-700"
                        >

                            <CalendarDays
                                size={16}
                                strokeWidth={1.7}
                            />

                            Set hours & prices

                        </button>

                    </div>

                    {/* ================= STEP 2 ================= */}

                    <div className="min-h-[200px] p-5 sm:p-7">

                        {/* Step number */}

                        <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#F4F4F5] text-[14px] font-semibold text-[#18181B]">
                            2
                        </div>

                        <div className="flex flex-wrap items-center gap-2">

                            <h3 className="text-[18px] font-semibold tracking-[-0.2px] text-[#18181B]">
                                Let AI take brand calls
                            </h3>

                            {/* Optional badge */}

                            <span className="rounded-full bg-[#F4F4F5] px-2.5 py-1 text-[12px] text-[#52525B]">
                                Optional
                            </span>

                        </div>

                        <p className="mt-3 text-[15px] leading-[1.7] text-[#71717A]">

                            Your AI agent talks in your voice, finds out
                            budget and timeline, and sends you a summary.

                        </p>

                    </div>

                </div>

            </section>

        </div>

    );
}