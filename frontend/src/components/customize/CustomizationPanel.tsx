"use client";

import {
    ImageIcon,
    CreditCard,
    Link2
} from "lucide-react";

import {
    WebsiteSettings,
    THEME_COLORS,
    WEBSITE_FONTS,
    FONT_VARIABLES
} from "@/types/customize";

interface CustomizationPanelProps {
    settings: WebsiteSettings;
    onChange: (settings: WebsiteSettings) => void;
}

export default function CustomizationPanel({
    settings,
    onChange
}: CustomizationPanelProps) {

    return (
        <aside className="flex flex-col gap-3">

            {/* Customization card */}
            <div className="flex flex-1 flex-col rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">

                <h2 className="text-lg font-semibold tracking-tight">
                    Make it yours
                </h2>

                <p className="mt-4 text-xs leading-relaxed text-neutral-500">
                    Pick a look for your site. You can change this anytime.
                </p>

                {/* Color selection */}
                <div className="mt-6">

                    <h3 className="mb-4 text-xs font-medium text-neutral-700">
                        Color
                    </h3>

                    <div className="flex flex-wrap gap-4">

                        {THEME_COLORS.map((color) => {

                            const selected =
                                settings.theme_color === color.value;

                            return (
                                <button
                                    key={color.name}
                                    type="button"
                                    aria-label={`Select ${color.name}`}
                                    aria-pressed={selected}
                                    onClick={() =>
                                        onChange({
                                            ...settings,
                                            theme_color: color.value
                                        })
                                    }
                                    className="flex cursor-pointer flex-col items-center gap-1.5"
                                >

                                    <div
                                        className={`rounded-full border p-[3px] transition ${
                                            selected
                                                ? "border-neutral-800"
                                                : "border-transparent"
                                        }`}
                                    >

                                        <div
                                            style={{
                                                backgroundColor: color.value
                                            }}
                                            className="h-8 w-8 rounded-full"
                                        />

                                    </div>

                                    <span className="text-[10px] text-neutral-500">
                                        {color.name}
                                    </span>

                                </button>
                            );
                        })}

                    </div>

                </div>

                {/* Font selection */}
                <div className="mt-6">

                    <h3 className="mb-4 text-xs font-medium text-neutral-700">
                        Font
                    </h3>

                    <div className="space-y-2">

                        {WEBSITE_FONTS.map((font) => (

                            <button
                                key={font}
                                type="button"
                                aria-pressed={
                                    settings.font_family === font
                                }
                                onClick={() =>
                                    onChange({
                                        ...settings,
                                        font_family: font
                                    })
                                }
                                style={{
                                    fontFamily: FONT_VARIABLES[font]
                                }}
                                className={`
                                    flex h-10 w-full cursor-pointer
                                    items-center gap-3 rounded-lg
                                    border bg-[#F0F0ED] px-3
                                    text-left text-xs transition
                                    ${
                                        settings.font_family === font
                                            ? "border-neutral-800"
                                            : "border-transparent hover:border-neutral-300"
                                    }
                                `}
                            >

                                <span className="text-base">
                                    Aa
                                </span>

                                {font}

                            </button>

                        ))}

                    </div>

                </div>

            </div>

            {/* Information card */}
            <div className="space-y-5 rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">

                <div className="flex items-center gap-3 text-xs text-neutral-600">

                    <ImageIcon
                        size={16}
                        className="shrink-0"
                    />

                    <span>
                        Post exclusive content for your subscribers
                    </span>

                </div>

                <div className="flex items-center gap-3 text-xs text-neutral-600">

                    <CreditCard
                        size={16}
                        className="shrink-0"
                    />

                    <span>
                        Sell memberships & one-off unlocks
                    </span>

                </div>

                <div className="flex items-center gap-3 text-xs text-neutral-600">

                    <Link2
                        size={16}
                        className="shrink-0"
                    />

                    <span>
                        Replace every other bio link with this one
                    </span>

                </div>

            </div>

        </aside>
    );
}