"use client";

import { ArrowUpRight } from "lucide-react";
import ProductPreview from "./ProductPreview";

interface HeroSectionProps {
    onGetStarted: () => void;
}

export default function HeroSection({
    onGetStarted
}: HeroSectionProps) {

    return (
        <section className="w-full overflow-hidden bg-[#FAFAF8] px-5 pb-16 pt-12 text-center md:px-10 lg:pt-14">

            {/* Eyebrow */}
            <p className="text-[12px] font-semibold uppercase tracking-[0.22em] text-neutral-500 md:text-[14px]">
                Designed for independent creators
            </p>

            {/* Headline */}
            <h1 className="mx-auto mt-5 max-w-[1250px] text-[44px] font-semibold leading-[1.08] tracking-[-0.055em] text-[#202020] sm:text-[64px] lg:text-[84px] 2xl:text-[96px]">

                Make your passion

                <span className="block">
                    your own business.
                </span>

            </h1>

            {/* Description */}
            <p className="mx-auto mt-5 max-w-[700px] text-[17px] leading-relaxed text-[#66665F] md:text-[20px]">

                Your website, your bookings, your brand.
                Everything you need to create something truly yours.

            </p>

            {/* Buttons */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-4">

                <button
                    onClick={onGetStarted}
                    className="group flex h-[54px] items-center justify-center gap-3 rounded-lg bg-[#202020] px-8 text-[16px] font-medium text-white transition-all duration-300 hover:bg-neutral-700"
                >
                    Get Started

                    <ArrowUpRight
                        size={19}
                        className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                </button>

                <a
                    href="#product-preview"
                    className="flex h-[54px] items-center justify-center rounded-lg border border-neutral-300 px-8 text-[16px] font-medium text-neutral-800 transition hover:bg-neutral-100"
                >
                    Learn More
                </a>

            </div>

            {/* Wider product preview */}
            <div
                id="product-preview"
                className="mx-auto mt-8 w-full max-w-[1440px] scroll-mt-10"
            >
                <ProductPreview />
            </div>

        </section>
    );
}