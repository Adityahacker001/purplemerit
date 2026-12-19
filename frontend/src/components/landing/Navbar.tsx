"use client";

import { Asterisk, Menu, X } from "lucide-react";
import { useState } from "react";

interface NavbarProps {
    onGetStarted: () => void;
}

export default function Navbar({ onGetStarted }: NavbarProps) {

    const [menuOpen, setMenuOpen] = useState(false);

    const links = ["Product", "Features", "About", "Explore"];

    return (
        <header className="relative z-40 w-full border-b border-neutral-200/60 bg-[#FAFAF8]">

            <nav className="mx-auto grid h-[84px] w-full max-w-[1800px] grid-cols-2 items-center px-6 lg:grid-cols-3 lg:px-14">

                {/* Logo */}
                <a href="/" className="flex items-center gap-2">

                    <Asterisk size={40} strokeWidth={3} />

                    <span className="text-[30px] font-bold tracking-tighter">
                        forma.
                    </span>

                </a>

                {/* Navigation links */}
                <div className="hidden items-center justify-center gap-10 lg:flex">

                    {links.map((link) => (
                        <a
                            key={link}
                            href="#product-preview"
                            className="text-[16px] font-medium text-neutral-600 transition-colors hover:text-black"
                        >
                            {link}
                        </a>
                    ))}

                </div>

                {/* Authentication buttons */}
                <div className="hidden items-center justify-end gap-7 lg:flex">

                    <button
                        onClick={onGetStarted}
                        className="whitespace-nowrap text-[16px] font-medium"
                    >
                        Sign in
                    </button>

                    <button
                        onClick={onGetStarted}
                        className="whitespace-nowrap rounded-lg bg-[#202020] px-6 py-3.5 text-[15px] font-medium text-white transition hover:bg-neutral-700"
                    >
                        Join as a Creator
                    </button>

                </div>

                <button
                    aria-label="Toggle menu"
                    aria-expanded={menuOpen}
                    onClick={() => setMenuOpen(!menuOpen)}
                    className="ml-auto lg:hidden"
                >
                    {menuOpen ? <X /> : <Menu />}
                </button>

            </nav>

            {menuOpen && (
                <div className="space-y-5 border-t border-neutral-200 p-6 lg:hidden">

                    {links.map((link) => (
                        <a
                            key={link}
                            href="#product-preview"
                            onClick={() => setMenuOpen(false)}
                            className="block text-base text-neutral-600"
                        >
                            {link}
                        </a>
                    ))}

                    <button
                        onClick={() => {
                            setMenuOpen(false);
                            onGetStarted();
                        }}
                        className="block text-base"
                    >
                        Sign in
                    </button>

                    <button
                        onClick={() => {
                            setMenuOpen(false);
                            onGetStarted();
                        }}
                        className="w-full rounded-lg bg-black py-4 text-white"
                    >
                        Join as a Creator
                    </button>

                </div>
            )}

        </header>
    );
}