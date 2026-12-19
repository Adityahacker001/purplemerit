export type WebsiteFont =
    | "Geist"
    | "Figtree"
    | "DM Sans"
    | "Urbanist";

export interface WebsiteSettings {
    theme_color: string;
    font_family: WebsiteFont;
}

export interface CreatorPreview {
    full_name: string;
    username: string;
    bio?: string | null;
    profile_image?: string | null;
}

export const THEME_COLORS = [
    { name: "Purple", value: "#6336F5" },
    { name: "Charcoal", value: "#080808" },
    { name: "Orange", value: "#FF5900" },
    { name: "Red", value: "#E92222" },
];

export const WEBSITE_FONTS: WebsiteFont[] = [
    "Geist",
    "Figtree",
    "DM Sans",
    "Urbanist",
];

export const FONT_VARIABLES: Record<WebsiteFont, string> = {
    Geist: "var(--font-geist-sans)",
    Figtree: "var(--font-figtree)",
    "DM Sans": "var(--font-dm-sans)",
    Urbanist: "var(--font-urbanist)",
};