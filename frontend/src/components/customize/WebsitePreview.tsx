"use client";

import {
    ImageIcon,
    ChevronDown,
    Share2,
    UserRound,
    BadgeCheck
} from "lucide-react";

import {
    CreatorPreview,
    WebsiteSettings,
    FONT_VARIABLES
} from "@/types/customize";

interface WebsitePreviewProps {
    profile: CreatorPreview;
    settings: WebsiteSettings;
}

export default function WebsitePreview({
    profile,
    settings
}: WebsitePreviewProps) {

    const color = settings.theme_color;

    return (
        <div
            className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm"
            style={{
                fontFamily: FONT_VARIABLES[settings.font_family]
            }}
        >
            {/* Browser top bar */}
            <div className="flex h-10 items-center gap-3 bg-[#F1F1EE] px-4">

                <div className="flex gap-1.5">
                    {[1, 2, 3].map((item) => (
                        <span
                            key={item}
                            className="h-2 w-2 rounded-full bg-neutral-300"
                        />
                    ))}
                </div>

                <div className="rounded-full bg-white px-3 py-1 text-[10px] text-neutral-500">
                    creators.app/{profile.username}
                </div>

            </div>

            {/* Scrollable website */}
            <div className="h-[610px] overflow-y-auto">

                {/* Website navbar */}
                <nav className="flex h-12 items-center justify-between border-b border-neutral-100 px-4">

                    <div className="flex items-center gap-5 text-[11px]">
                        <span className="border-b border-black pb-1 font-semibold">
                            Home
                        </span>

                        <span className="text-neutral-500">
                            Exclusive
                        </span>
                    </div>

                    <div className="flex items-center gap-3">

                        <span className="text-[10px]">
                            Log in
                        </span>

                        <span
                            style={{ backgroundColor: color }}
                            className="rounded-md px-4 py-2 text-[10px] font-medium text-white"
                        >
                            Join
                        </span>

                        <Share2 size={12} />

                    </div>

                </nav>

                {/* Three column website */}
                <div className="grid min-w-[600px] grid-cols-[1fr_1.45fr_0.8fr] items-start gap-3 p-4">

                    {/* LEFT: Creator profile */}
                    <section>

                        <div className="overflow-hidden rounded-xl bg-[#F5F5F2]">

                            <div className="h-44 overflow-hidden">

                                <img
                                    src="/images/creator-cover.jpg"
                                    alt="Creator cover"
                                    className="h-full w-full object-cover"
                                />

                            </div>

                            {/* Profile photo */}
                            <div className="relative -mt-7 flex justify-center">

                                <div
                                    style={{ borderColor: color }}
                                    className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border-[3px] bg-neutral-200"
                                >

                                    {profile.profile_image ? (
                                        <img
                                            src={profile.profile_image}
                                            alt={profile.full_name}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <UserRound size={24} />
                                    )}

                                </div>

                            </div>

                            {/* Creator information */}
                            <div className="px-3 pb-4 pt-2 text-center">

                                <div className="flex items-center justify-center gap-1">

                                    <h2 className="text-[13px] font-semibold">
                                        {profile.full_name}
                                    </h2>

                                    <BadgeCheck
                                        size={12}
                                        style={{ color }}
                                    />

                                </div>

                                <p className="mt-2 text-[9px] leading-relaxed text-neutral-500">
                                    {profile.bio ||
                                        "Sharing my journey, experiences and exclusive content with my community."}
                                </p>

                                <div className="mt-3 flex gap-1.5">

                                    <span
                                        style={{ backgroundColor: color }}
                                        className="flex-1 rounded-md px-1 py-2 text-[9px] font-medium text-white"
                                    >
                                        Send Enquiry
                                    </span>

                                    <span className="flex flex-1 items-center justify-center gap-1 rounded-md border border-neutral-200 bg-white py-2 text-[9px]">
                                        Connect
                                        <ChevronDown size={9} />
                                    </span>

                                </div>

                            </div>

                        </div>

                        {/* Highlights */}
                        <div className="mt-3 rounded-lg bg-[#F5F5F2] p-3">

                            <h3 className="text-[11px] font-semibold">
                                Highlights
                            </h3>

                            <div className="mt-8 flex justify-between gap-1 text-[8px] text-neutral-500">
                                <span>About</span>
                                <span>Routine</span>
                                <span>Studio</span>
                                <span>Travel</span>
                            </div>

                        </div>

                    </section>

                    {/* CENTER: Creator posts */}
                    <section>

                        <div className="mb-3 flex flex-wrap items-center gap-2 text-[9px]">

                            <span className="rounded-full bg-neutral-800 px-2.5 py-1.5 text-white">
                                All
                            </span>

                            <span>Members Only</span>

                            <span>Public</span>

                        </div>

                        <h3 className="mb-1 text-[11px] font-semibold">
                            Recent
                        </h3>

                        <p className="mb-2 text-[9px] text-neutral-400">
                            Pinned · 1h ago
                        </p>

                        {/* First post image grid */}
                        <div className="grid h-40 grid-cols-5 grid-rows-2 gap-px overflow-hidden rounded-lg bg-white">

                            <div className="col-span-3 row-span-2 flex items-center justify-center bg-[#CFCECA]">
                                <ImageIcon size={14} className="text-neutral-500" />
                            </div>

                            {[1, 2, 3].map((item) => (
                                <div
                                    key={item}
                                    className="flex items-center justify-center bg-[#CFCECA]"
                                >
                                    <ImageIcon size={10} className="text-neutral-500" />
                                </div>
                            ))}

                            <div className="flex items-center justify-center bg-neutral-600 text-xs text-white">
                                +3
                            </div>

                        </div>

                        <p className="mt-2 text-[10px] font-medium">
                            Sunday market haul + what’s in my studio bag this week
                        </p>

                        <p className="mt-3 text-[9px] text-neutral-400">
                            2h ago
                        </p>

                        <p className="mt-2 text-[10px] leading-relaxed">
                            Three things I wish someone told me before
                            my first year of teaching yoga.
                        </p>

                        <p className="mt-1 text-[9px] leading-relaxed text-neutral-500">
                            Take a look behind the scenes and discover
                            the little moments from my everyday routine.
                        </p>

                        <span className="text-[9px] font-medium">
                            See more
                        </span>

                        {/* Second post */}
                        <div className="mt-5">

                            <p className="mb-2 text-[9px] text-neutral-400">
                                6h ago
                            </p>

                            <div className="grid h-40 grid-cols-3 grid-rows-2 gap-px overflow-hidden rounded-lg">

                                <div className="col-span-2 row-span-2 flex items-center justify-center bg-[#CFCECA]">
                                    <ImageIcon size={14} className="text-neutral-500" />
                                </div>

                                {[1, 2].map((item) => (
                                    <div
                                        key={item}
                                        className="flex items-center justify-center bg-[#CFCECA]"
                                    >
                                        <ImageIcon size={12} className="text-neutral-500" />
                                    </div>
                                ))}

                            </div>

                            <p className="mt-2 text-[10px]">
                                Studio shoot
                            </p>

                            <p className="mt-3 text-[9px] text-neutral-400">
                                10h ago
                            </p>

                        </div>

                    </section>

                    {/* RIGHT: Events and subscriptions */}
                    <section>

                        {/* Live Q&A card */}
                        <div
                            className="relative flex h-36 flex-col justify-between overflow-hidden rounded-xl p-3 text-white"
                            style={{
                                background: `linear-gradient(145deg, ${color}, #151022)`
                            }}
                        >

                            <div className="absolute -right-5 -top-8 h-28 w-28 rounded-full bg-white/10" />

                            <span className="relative w-fit rounded-full bg-white/15 px-2 py-1 text-[7px]">
                                UPCOMING EVENT
                            </span>

                            <div className="relative">

                                <h3 className="text-[11px] font-semibold leading-tight">
                                    Live Q&A: Building a Slow Morning Routine
                                </h3>

                                <span className="mt-2 inline-block rounded bg-white px-2 py-1.5 text-[8px] font-medium text-black">
                                    Set Reminder
                                </span>

                            </div>

                        </div>

                        {/* Subscriptions */}
                        <div className="mt-5 flex items-center justify-between">

                            <h3 className="text-[11px] font-semibold">
                                Subscriptions
                            </h3>

                            <span className="text-[8px]">
                                View all →
                            </span>

                        </div>

                        {[
                            {
                                name: "Community",
                                price: "₹199",
                                description: "Community access"
                            },
                            {
                                name: "Inner Circle",
                                price: "₹599",
                                description: "Everything in Community"
                            }
                        ].map((plan) => (

                            <div
                                key={plan.name}
                                className="mt-3 rounded-lg bg-[#F5F5F2] p-3"
                            >

                                <p className="text-[10px]">
                                    {plan.name}
                                </p>

                                <p className="text-sm font-semibold">
                                    {plan.price}

                                    <span className="text-[8px] font-normal text-neutral-500">
                                        /mo
                                    </span>

                                </p>

                                <p className="my-2 text-[8px] text-neutral-500">
                                    {plan.description}
                                </p>

                                <div
                                    style={{ backgroundColor: color }}
                                    className="rounded-md py-2 text-center text-[9px] font-medium text-white"
                                >
                                    Subscribe
                                </div>

                            </div>

                        ))}

                    </section>

                </div>

            </div>

        </div>
    );
}