"use client";

import { useEffect, useRef, useState } from "react";
import { Menu } from "lucide-react";

import Sidebar from "@/components/layout/Sidebar";

import {
    NavigationGuardProvider
} from "@/context/NavigationGuardContext";

export default function DashboardLayout({
    children
}: {
    children: React.ReactNode;
}) {

    const [mobileOpen, setMobileOpen] = useState(false);
    const menuButtonRef = useRef<HTMLButtonElement>(null);
    const drawerWasOpen = useRef(false);

    useEffect(() => {
        const previousOverflow = document.body.style.overflow;

        if (mobileOpen) {
            document.body.style.overflow = "hidden";
            drawerWasOpen.current = true;
        } else if (drawerWasOpen.current) {
            menuButtonRef.current?.focus();
            drawerWasOpen.current = false;
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") setMobileOpen(false);
        };
        const handleResize = () => {
            if (window.matchMedia("(min-width: 768px)").matches) {
                setMobileOpen(false);
            }
        };

        if (mobileOpen) {
            document.addEventListener("keydown", handleKeyDown);
            window.addEventListener("resize", handleResize);
        }

        return () => {
            if (mobileOpen) document.body.style.overflow = previousOverflow;
            document.removeEventListener("keydown", handleKeyDown);
            window.removeEventListener("resize", handleResize);
        };
    }, [mobileOpen]);

    return (

        <NavigationGuardProvider>

            <div className="relative flex h-dvh w-full overflow-hidden bg-white text-[#18181B]">

                <header
                    inert={mobileOpen}
                    className="absolute inset-x-0 top-0 z-30 flex h-[calc(60px+env(safe-area-inset-top))] items-center justify-between border-b border-neutral-200 bg-white px-4 pt-[env(safe-area-inset-top)] md:hidden"
                >
                    <div className="flex items-center gap-2">
                        <span className="h-7 w-7 rounded-[7px] bg-[#18181B]" />
                        <span className="text-[19px] font-semibold tracking-tight">Creators.app</span>
                    </div>
                    <button
                        ref={menuButtonRef}
                        type="button"
                        aria-label="Open navigation menu"
                        aria-controls="dashboard-navigation"
                        aria-expanded={mobileOpen}
                        onClick={() => setMobileOpen(true)}
                        className="flex h-11 w-11 items-center justify-center rounded-lg text-[#18181B] hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7963b0]"
                    >
                        <Menu size={22} />
                    </button>
                </header>

                <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

                <main
                    inert={mobileOpen}
                    className={`min-w-0 flex-1 bg-white pt-[calc(60px+env(safe-area-inset-top))] md:pt-0 ${
                        mobileOpen ? "overflow-hidden" : "overflow-y-auto"
                    }`}
                >

                    {children}

                </main>

            </div>

        </NavigationGuardProvider>

    );

}
