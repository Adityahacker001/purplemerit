"use client";

import { useEffect, useState } from "react";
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
    LogOut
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

export default function Sidebar() {

    const pathname = usePathname();
    const router = useRouter();

    const { requestNavigation } = useNavigationGuard();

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

        <aside className="flex h-dvh w-[248px] 2xl:w-[290px] shrink-0 flex-col border-r border-[#dedfe3] bg-[#F3F4F7] px-5 py-6">

            {/* Brand logo */}
            <Link
                href="/dashboard"
                onClick={event => handleNavigation(event, "/dashboard")}
                className="mb-6 flex items-center gap-2"
            >
                <div className="h-7 w-7 rounded-[7px] bg-[#18181B]" />
                <span className="text-[19px] font-semibold tracking-tight">
                    Creators.app
                </span>
            </Link>

            {/* Website card */}
            <div className="mb-6">
                <p className="mb-3 text-[11px] font-medium text-[#77777E]">
                    YOUR WEBSITE
                </p>
                <Link
                    href="/customize"
                    onClick={event => handleNavigation(event, "/customize")}
                    className="flex items-center gap-2.5 rounded-xl border border-[#E2E3E7] bg-white p-3 transition hover:border-neutral-300"
                >
                    {renderAvatar()}
                    <span className="min-w-0 flex-1 truncate text-[13px] font-medium">
                        creators.app/{profile?.username || "creator"}
                    </span>
                    <ChevronRight size={16} className="shrink-0 text-neutral-500" />
                </Link>
            </div>

            {/* Navigation */}
            <nav className="min-h-0 flex-1 space-y-6 overflow-y-auto">

                {navigation.map((group) => (

                    <div key={group.title}>

                        <p className="mb-2 px-2 text-[11px] font-medium text-[#77777E]">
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

                                const classes = `flex w-full items-center gap-3 rounded-md border px-3 py-3 text-[15px] transition ${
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

                                        <span className="flex-1">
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
                                        onClick={event => handleNavigation(event, item.href!)}
                                        className={classes}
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

                    <div className="absolute bottom-full left-0 mb-2 w-full rounded-lg border border-neutral-200 bg-white p-2 shadow-lg">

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
                    className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-[#E0E1E5] bg-white p-3 text-left"
                >

                    {renderAvatar()}

                    <div className="min-w-0 flex-1">

                        <p className="truncate text-[15px] font-medium">
                            {profile?.full_name || "Creator"}
                        </p>

                        <p className="mt-1 truncate text-[12px] text-neutral-500">
                            {email}
                        </p>

                    </div>

                    <ChevronsUpDown
                        size={17}
                        className="shrink-0 text-neutral-500"
                    />

                </button>

            </div>

        </aside>

    );
}