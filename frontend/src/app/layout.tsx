import type { Metadata } from "next";
import {
    Geist,
    Figtree,
    DM_Sans,
    Urbanist
} from "next/font/google";

import "./globals.css";

const geist = Geist({
    subsets: ["latin"],
    variable: "--font-geist-sans",
});

const figtree = Figtree({
    subsets: ["latin"],
    variable: "--font-figtree",
});

const dmSans = DM_Sans({
    subsets: ["latin"],
    variable: "--font-dm-sans",
});

const urbanist = Urbanist({
    subsets: ["latin"],
    variable: "--font-urbanist",
});

export const metadata: Metadata = {
    title: "Forma — Your Creator Platform",
    description: "Build your website and manage your bookings.",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body
                className={`
                    ${geist.variable}
                    ${figtree.variable}
                    ${dmSans.variable}
                    ${urbanist.variable}
                    antialiased
                `}
            >
                {children}
            </body>
        </html>
    );
}