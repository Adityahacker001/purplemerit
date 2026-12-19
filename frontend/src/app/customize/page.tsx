"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import WebsitePreview from "@/components/customize/WebsitePreview";
import CustomizationPanel from "@/components/customize/CustomizationPanel";

import { profileService } from "@/services/profileService";

import type {
    CreatorPreview,
    WebsiteSettings
} from "@/types/customize";

export default function CustomizePage() {

    const router = useRouter();

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [profile, setProfile] =
        useState<CreatorPreview | null>(null);

    const [settings, setSettings] =
        useState<WebsiteSettings>({
            theme_color: "#6336F5",
            font_family: "Geist"
        });

    // Fetch actual creator profile
    useEffect(() => {

        const fetchProfile = async () => {

            try {

                const response =
                    await profileService.getProfile();

                if (!response.success || !response.profile) {
                    setError("Unable to load your profile.");
                    return;
                }

                setProfile(response.profile);

            } catch (error) {

                console.error(error);

                setError(
                    "Unable to load your website preview."
                );

            } finally {

                setLoading(false);

            }

        };

        fetchProfile();

    }, []);

    // Temporary frontend save
    const handleComplete = () => {

        localStorage.setItem(
            "website_settings",
            JSON.stringify(settings)
        );

        router.push("/dashboard/bookings");

    };

    const handleSkip = () => {

        router.push("/dashboard");

    };

    // Loading state
    if (loading) {

        return (
            <main className="flex min-h-screen items-center justify-center bg-white">

                <div className="flex flex-col items-center gap-3">

                    <Loader2
                        size={32}
                        className="animate-spin text-[#6336F5]"
                    />

                    <p className="text-sm text-neutral-500">
                        Preparing your website...
                    </p>

                </div>

            </main>
        );

    }

    // Error state
    if (error || !profile) {

        return (
            <main className="flex min-h-screen items-center justify-center bg-white">

                <div className="text-center">

                    <p className="text-sm text-red-500">
                        {error || "Profile not found."}
                    </p>

                    <button
                        onClick={() => window.location.reload()}
                        className="mt-4 cursor-pointer rounded-lg bg-black px-5 py-2 text-sm text-white"
                    >
                        Try again
                    </button>

                </div>

            </main>
        );

    }

    return (

        <main className="
            min-h-screen
            w-full
            bg-white
            px-4
            py-10
            text-neutral-900
            sm:px-8
            lg:px-12
            xl:px-16
        ">

            <div className="mx-auto w-full max-w-[1480px]">

                {/* Page heading */}
                <header className="mb-10 text-center">

                    <h1 className="text-[28px] font-semibold tracking-tight sm:text-[32px]">
                        Here's your website
                    </h1>

                    <p className="mt-2 text-sm text-neutral-500 sm:text-[15px]">
                        Preview and customize the look — you can always change this later.
                    </p>

                </header>

                {/* Main layout */}
                <div className="
                    grid
                    w-full
                    grid-cols-1
                    items-stretch
                    gap-6
                    lg:grid-cols-[minmax(0,1.56fr)_minmax(0,1fr)]
                ">

                    {/* Left side: Website preview */}
                    <div className="min-w-0">

                        <WebsitePreview
                            profile={profile}
                            settings={settings}
                        />

                    </div>

                    {/* Right side: Customization panel */}
                    <div className="flex min-w-0 flex-col [&>*]:flex-1">

                        <CustomizationPanel
                            settings={settings}
                            onChange={setSettings}
                        />

                    </div>

                </div>

                {/* Bottom action buttons */}
                <div className="mt-9 flex flex-wrap items-center gap-4">

                    <button
                        type="button"
                        onClick={handleComplete}
                        className="
                            h-[52px]
                            cursor-pointer
                            rounded-lg
                            bg-[#6336F5]
                            px-7
                            text-sm
                            font-medium
                            text-white
                            transition-colors
                            hover:bg-[#5024DE]
                        "
                    >
                        Complete Building the Website
                    </button>

                    <button
                        type="button"
                        onClick={handleSkip}
                        className="
                            h-[52px]
                            cursor-pointer
                            rounded-lg
                            border
                            border-neutral-200
                            bg-[#FAFAF8]
                            px-8
                            text-sm
                            font-medium
                            text-neutral-700
                            transition-colors
                            hover:bg-neutral-100
                        "
                    >
                        Skip to Dashboard
                    </button>

                </div>

            </div>

        </main>

    );
}