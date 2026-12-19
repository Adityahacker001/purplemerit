"use client";

import ProfileForm from "@/components/onboarding/ProfileForm";

export default function OnboardingPage() {
    return (
        <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#FAFAF8] px-4 py-10">

            {/* Background landing page effect */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex flex-col items-center pt-28 opacity-20 blur-[5px]"
            >
                <h1 className="max-w-4xl text-center text-5xl font-semibold tracking-tight md:text-7xl">
                    Make your passion
                    <span className="block">
                        your own business.
                    </span>
                </h1>

                <div className="mt-12 h-[420px] w-[80%] max-w-6xl rounded-xl bg-neutral-300" />
            </div>

            {/* Profile completion card */}
            <div className="relative z-10 w-full max-w-[440px] rounded-2xl border border-neutral-200 bg-white p-8 shadow-xl">

                <div className="mb-7 text-center">

                    <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
                        Complete your profile
                    </h1>

                    <p className="mt-2 text-sm text-neutral-500">
                        Tell us a little about yourself.
                    </p>

                </div>

                <ProfileForm />

            </div>

        </main>
    );
}