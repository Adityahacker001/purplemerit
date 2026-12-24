"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { useNavigationGuard } from "@/context/NavigationGuardContext";

import type { MouseEvent } from "react";

import {
    House,
    CalendarDays,
    MessageCircle,
    ChartNoAxesColumnIncreasing,
    Handshake,
    Zap,
    Images,
    Wallet,
    BookOpen,
    ChevronRight,
    ChevronsUpDown,
    LogOut,
    X
} from "lucide-react";

import { authService } from "@/services/authService";
import { profileService } from "@/services/profileService";

import type { LucideIcon } from "lucide-react";

interface NavigationItem {
    name: string;
    icon: LucideIcon;
    href?: string;
    badge?: number;
}

interface NavigationGroup {
    title: string;
    items: NavigationItem[];
}

const navigation: NavigationGroup[] = [
    {
        title: "OVERVIEW",
        items: [
            { name: "Home", icon: House, href: "/dashboard" },
            { name: "Bookings", icon: CalendarDays, href: "/dashboard/bookings" },
            { name: "Messages", icon: MessageCircle },
            { name: "Analytics", icon: ChartNoAxesColumnIncreasing }
        ]
    },
    {
        title: "MAIN",
        items: [
            { name: "Brands & Work", icon: Handshake, badge: 3 },
            { name: "DM Automation", icon: Zap },
            { name: "Scheduling Posts", icon: Images }
        ]
    },
    {
        title: "MORE",
        items: [
            { name: "Wallet & Earnings", icon: Wallet },
            { name: "Learn & Earn", icon: BookOpen }
        ]
    }
];

interface CreatorProfile {
    full_name: string;
    username: string;
    profile_image?: string | null;
}

interface SidebarProps {
    mobileOpen: boolean;
    onClose: () => void;
}

export default function Sidebar({ mobileOpen, onClose }: SidebarProps) {

    const pathname = usePathname();
    const router = useRouter();

    const { requestNavigation } = useNavigationGuard();
    const closeButtonRef = useRef<HTMLButtonElement>(null);
    const sidebarRef = useRef<HTMLElement>(null);

    useEffect(() => {
        if (!mobileOpen) return;

        closeButtonRef.current?.focus();
        const trapFocus = (event: KeyboardEvent) => {
            if (event.key !== "Tab") return;

            const focusable = sidebarRef.current?.querySelectorAll<HTMLElement>(
                'a[href], button:not(:disabled), [tabindex]:not([tabindex="-1"])'
            );
            if (!focusable?.length) return;

            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        };

        document.addEventListener("keydown", trapFocus);
        return () => document.removeEventListener("keydown", trapFocus);
    }, [mobileOpen]);

    const handleNavigation = (
        event: MouseEvent<HTMLAnchorElement>,
        href: string
    ) => {

        if (
            event.ctrlKey ||
            event.metaKey ||
            event.shiftKey ||
            event.altKey ||
            event.button !== 0
        ) {
            return;
        }

        event.preventDefault();

        if (pathname === href) return;

        requestNavigation(() => {
            router.push(href);
        });

    };

    const [profile, setProfile] =
        useState<CreatorProfile | null>(null);

    const [email, setEmail] = useState("");
    const [accountOpen, setAccountOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {

        const fetchCreator = async () => {

            try {

                const [profileResponse, authResponse] =
                    await Promise.all([
                        profileService.getProfile(),
                        authService.getMe()
                    ]);

                if (profileResponse.success && profileResponse.profile) {
                    setProfile(profileResponse.profile);
                }

                if (authResponse.success) {
                    setEmail(
                        authResponse.user?.email ||
                        authResponse.user?.phone ||
                        ""
                    );
                }

            } catch (err) {
                console.error("Unable to fetch creator:", err);
            }

        };

        fetchCreator();

    }, []);

    const initials = profile?.full_name
        ?.split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((name) => name[0].toUpperCase())
        .join("") || "C";

    const handleLogout = async () => {

        try {

            setLoggingOut(true);
            setError("");

            await authService.logout();

            window.location.replace("/");

        } catch {

            setError("Unable to log out. Please try again.");

        } finally {

            setLoggingOut(false);

        }
    };

    const renderAvatar = () => (

        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#292929] text-[13px] font-medium text-white">

            {profile?.profile_image ? (

                <img
                    src={profile.profile_image}
                    alt="Creator profile"
                    className="h-full w-full object-cover"
                />

            ) : initials}

        </div>

    );

    return (

        <>
            {mobileOpen && (
                <button
                    type="button"
                    aria-label="Close navigation menu"
                    onClick={onClose}
                    className="fixed inset-0 z-40 bg-black/40 md:hidden"
                />
            )}

        <aside
            ref={sidebarRef}
            id="dashboard-navigation"
            aria-label="Creator navigation"
            aria-modal={mobileOpen ? true : undefined}
            role={mobileOpen ? "dialog" : undefined}
            className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-[88vw] max-w-[320px] shrink-0 flex-col border-r border-[#dedfe3] bg-[#F3F4F7] px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] transition-transform duration-200 md:visible md:static md:z-auto md:h-dvh md:w-[76px] md:translate-x-0 md:px-2 md:py-5 lg:w-[248px] lg:px-5 lg:py-6 2xl:w-[290px] ${
                mobileOpen ? "visible translate-x-0" : "invisible -translate-x-full"
            }`}
        >

            {/* Brand logo */}
            <div className="mb-6 flex items-center gap-2">
                <Link
                    href="/dashboard"
                    onClick={event => {
                        onClose();
                        handleNavigation(event, "/dashboard");
                    }}
                    className="flex min-w-0 items-center gap-2"
                >
                    <div className="h-7 w-7 shrink-0 rounded-[7px] bg-[#18181B]" />
                    <span className="text-[19px] font-semibold tracking-tight md:hidden lg:block">
                        Creators.app
                    </span>
                </Link>
                <button
                    ref={closeButtonRef}
                    type="button"
                    aria-label="Close navigation menu"
                    onClick={onClose}
                    className="ml-auto flex h-10 w-10 items-center justify-center rounded-lg text-neutral-600 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7963b0] md:hidden"
                >
                    <X size={20} />
                </button>
            </div>

            {/* Website card */}
            <div className="mb-6 min-w-0">
                <p className="mb-3 text-[11px] font-medium text-[#77777E] md:hidden lg:block">
                    YOUR WEBSITE
                </p>
                <Link
                    href="/customize"
                    onClick={event => {
                        onClose();
                        handleNavigation(event, "/customize");
                    }}
                    aria-label={`Your website: creators.app/${profile?.username || "creator"}`}
                    title="Your website"
                    className="flex min-w-0 items-center gap-2.5 rounded-xl border border-[#E2E3E7] bg-white p-3 transition hover:border-neutral-300 md:justify-center md:p-2 lg:justify-start lg:p-3"
                >
                    {renderAvatar()}
                    <span className="min-w-0 flex-1 truncate text-[13px] font-medium md:hidden lg:block">
                        creators.app/{profile?.username || "creator"}
                    </span>
                    <ChevronRight size={16} className="shrink-0 text-neutral-500 md:hidden lg:block" />
                </Link>
            </div>

            {/* Navigation */}
            <nav className="min-h-0 flex-1 space-y-6 overflow-y-auto">

                {navigation.map((group) => (

                    <div key={group.title}>

                        <p className="mb-2 px-2 text-[11px] font-medium text-[#77777E] md:sr-only lg:not-sr-only">
                            {group.title}
                        </p>

                        <div className="space-y-1">

                            {group.items.map((item) => {

                                const Icon = item.icon;

                                const isActive =
                                    item.href === pathname ||
                                    (
                                        item.href === "/dashboard/bookings" &&
                                        pathname.startsWith("/dashboard/availability")
                                    );

                                const classes = `flex w-full items-center gap-3 rounded-md border px-3 py-3 text-[15px] transition md:justify-center md:px-2 lg:justify-start lg:px-3 ${
                                    isActive
                                        ? "border-[#E0E1E5] bg-white font-medium text-[#18181B]"
                                        : "border-transparent text-[#45454B] hover:bg-white/60"
                                }`;

                                const content = (
                                    <>
                                        <Icon
                                            size={19}
                                            strokeWidth={1.6}
                                            className="shrink-0"
                                        />

                                        <span className="flex-1 md:hidden lg:block">
                                            {item.name}
                                        </span>

                                        {"badge" in item && item.badge && (

                                            <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full bg-[#E84B55] text-[10px] text-white">
                                                {item.badge}
                                            </span>

                                        )}
                                    </>
                                );

                                return item.href ? (

                                    <Link
                                        key={item.name}
                                        href={item.href}
                                        onClick={event => {
                                            onClose();
                                            handleNavigation(event, item.href!);
                                        }}
                                        className={classes}
                                        title={item.name}
                                        aria-current={
                                            isActive ? "page" : undefined
                                        }
                                    >
                                        {content}
                                    </Link>

                                ) : (

                                    <button
                                        key={item.name}
                                        type="button"
                                        disabled
                                        title="Coming soon"
                                        className={`${classes} cursor-not-allowed text-left`}
                                    >
                                        {content}
                                    </button>

                                );

                            })}

                        </div>

                    </div>

                ))}

            </nav>

            {/* Bottom account */}
            <div className="relative mt-4 shrink-0">

                {accountOpen && (

                    <div className="absolute bottom-full left-0 z-30 mb-2 w-full rounded-lg border border-neutral-200 bg-white p-2 shadow-lg md:left-full md:bottom-0 md:mb-0 md:ml-2 md:w-[220px] lg:left-0 lg:bottom-full lg:mb-2 lg:ml-0 lg:w-full">

                        <button
                            onClick={() => requestNavigation(() => { void handleLogout(); })}
                            disabled={loggingOut}
                            className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-neutral-100"
                        >

                            <LogOut size={19} />

                            {loggingOut
                                ? "Logging out..."
                                : "Log out"}

                        </button>

                        {error && (
                            <p className="p-2 text-xs text-red-500">
                                {error}
                            </p>
                        )}

                    </div>

                )}

                <button
                    type="button"
                    onClick={() => setAccountOpen(!accountOpen)}
                    aria-expanded={accountOpen}
                    aria-label={`Account menu for ${profile?.full_name || "Creator"}`}
                    title="Account"
                    className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-[#E0E1E5] bg-white p-3 text-left md:justify-center md:p-2 lg:justify-start lg:p-3"
                >

                    {renderAvatar()}

                    <div className="min-w-0 flex-1 md:hidden lg:block">

                        <p className="truncate text-[15px] font-medium">
                            {profile?.full_name || "Creator"}
                        </p>

                        <p className="mt-1 truncate text-[12px] text-neutral-500">
                            {email}
                        </p>

                    </div>

                    <ChevronsUpDown
                        size={17}
                        className="shrink-0 text-neutral-500 md:hidden lg:block"
                    />

                </button>

            </div>

        </aside>
        </>

    );
}