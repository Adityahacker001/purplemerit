
"use client";

import {
    useEffect,
    useState,
    useRef
} from "react";

import { useRouter } from "next/navigation";

import {
    ArrowLeft,
    Globe,
    Loader2,
    Check,
    X,
    CalendarDays,
    Wallet
} from "lucide-react";

import axios from "axios";

import WeeklySchedule from "@/components/availability/WeeklySchedule";
import BookingRules from "@/components/availability/BookingRules";
import UnavailableDays from "@/components/availability/unavailableDays";
import UnsavedChangesModal from "@/components/availability/UnsavedChangesModal";

import { useNavigationGuard } from "@/context/NavigationGuardContext";

import { availabilityService } from "@/services/availabilityService";

import type { AvailabilityData } from "@/types/availability";

type Tab = "availability" | "pricing";

type ModalMode = "navigation" | "tab";

const timezones = [
    { value: "Asia/Kolkata", label: "Asia/Kolkata (IST)" },
    { value: "Asia/Dubai", label: "Asia/Dubai" },
    { value: "Asia/Singapore", label: "Asia/Singapore" },
    { value: "Europe/London", label: "Europe/London" },
    { value: "America/New_York", label: "America/New_York" },
    { value: "America/Los_Angeles", label: "America/Los_Angeles" },
    { value: "Australia/Sydney", label: "Australia/Sydney" }
];

export default function AvailabilityPage() {

    const router = useRouter();

    const {
        registerGuard,
        requestNavigation
    } = useNavigationGuard();

    const [data, setData] =
        useState<AvailabilityData | null>(null);

    const [originalData, setOriginalData] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    const [activeTab, setActiveTab] =
        useState<Tab>("availability");

    const [showUnsavedModal, setShowUnsavedModal] =
        useState(false);

    const [modalMode, setModalMode] =
        useState<ModalMode>("navigation");

    const pendingActionRef =
        useRef<(() => void) | null>(null);

    const savingRef = useRef(false);

    const hasChanges =
        data !== null &&
        JSON.stringify(data) !== originalData;

    // Load availability

    useEffect(() => {

        const loadAvailability = async () => {

            try {

                const response =
                    await availabilityService.getAvailability();

                if (!response.success) {
                    throw new Error("Unable to load availability.");
                }

                setData(response.data);

                setOriginalData(
                    JSON.stringify(response.data)
                );

            } catch {

                setError(
                    "Unable to load availability. Please refresh."
                );

            } finally {

                setLoading(false);

            }

        };

        loadAvailability();

    }, []);

    // Protect sidebar navigation

    useEffect(() => {

        return registerGuard(action => {

            if (savingRef.current) return;

            if (!hasChanges) {
                action();
                return;
            }

            pendingActionRef.current = action;

            setModalMode("navigation");
            setError("");
            setShowUnsavedModal(true);

        });

    }, [hasChanges, registerGuard]);

    // Browser refresh / close protection

    useEffect(() => {

        const handleBeforeUnload = (
            event: BeforeUnloadEvent
        ) => {

            if (hasChanges || savingRef.current) {

                event.preventDefault();
                event.returnValue = "";

            }

        };

        window.addEventListener(
            "beforeunload",
            handleBeforeUnload
        );

        return () => {

            window.removeEventListener(
                "beforeunload",
                handleBeforeUnload
            );

        };

    }, [hasChanges]);

    // Hide success toast

    useEffect(() => {

        if (!success) return;

        const timer = setTimeout(() => {
            setSuccess(false);
        }, 3500);

        return () => clearTimeout(timer);

    }, [success]);

    // Save availability

    const handleSave = async (): Promise<boolean> => {

        if (!data || savingRef.current) return false;

        savingRef.current = true;

        setSaving(true);
        setError("");
        setSuccess(false);

        try {

            const response =
                await availabilityService.saveAvailability(data);

            if (!response.success) {

                setError(
                    response.message ||
                    "Unable to save availability."
                );

                return false;

            }

            const savedData: AvailabilityData = {

                ...data,

                settings: {
                    ...data.settings,
                    is_availability_configured: true
                }

            };

            setData(savedData);

            setOriginalData(
                JSON.stringify(savedData)
            );

            setSuccess(true);

            return true;

        } catch (err) {

            setError(

                axios.isAxiosError(err)

                    ? err.response?.data?.message ||
                      "Unable to save availability."

                    : "Something went wrong."

            );

            return false;

        } finally {

            savingRef.current = false;

            setSaving(false);

        }

    };

    // Back button

    const handleBack = () => {

        requestNavigation(() => {

            router.push("/dashboard/bookings");

        });

    };

    // Switch between Availability and Pricing

    const handleTabChange = (tab: Tab) => {

        if (
            activeTab === tab ||
            savingRef.current
        ) {
            return;
        }

        if (hasChanges) {

            pendingActionRef.current = () => {
                setActiveTab(tab);
            };

            setModalMode("tab");
            setError("");
            setShowUnsavedModal(true);

            return;

        }

        setActiveTab(tab);

    };

    // Continue pending navigation

    const continueNavigation = () => {

        const action = pendingActionRef.current;

        pendingActionRef.current = null;

        setShowUnsavedModal(false);

        action?.();

    };

    // Save and leave / Save and switch tab

    const handleSaveAndContinue = async () => {

        const saved = await handleSave();

        if (!saved) return;

        continueNavigation();

    };

    // Discard unsaved changes

    const handleDiscard = () => {

        if (savingRef.current) return;

        if (originalData) {

            setData(
                JSON.parse(originalData) as AvailabilityData
            );

        }

        setError("");

        continueNavigation();

    };

    // Keep editing

    const handleCancelNavigation = () => {

        if (savingRef.current) return;

        pendingActionRef.current = null;

        setShowUnsavedModal(false);
        setError("");

    };

    // Loading state

    if (loading) {

        return (

            <div className="flex min-h-[80vh] items-center justify-center">

                <Loader2
                    size={30}
                    className="animate-spin text-neutral-500"
                />

            </div>

        );

    }

    // Error state

    if (!data) {

        return (

            <div className="p-10">

                <p className="text-sm text-red-500">
                    {error}
                </p>

                <button
                    onClick={() => window.location.reload()}
                    className="mt-4 rounded-lg bg-black px-4 py-2 text-sm text-white"
                >
                    Try again
                </button>

            </div>

        );

    }

    return (

        <div className="w-full min-w-0 px-4 py-6 sm:px-6 sm:py-8 lg:px-10 2xl:px-12">

            {/* Back button */}

            <button
                type="button"
                onClick={handleBack}
                disabled={saving}
                className="mb-6 flex cursor-pointer items-center gap-2 text-sm text-neutral-600 hover:text-black disabled:opacity-50"
            >

                <ArrowLeft size={16} />

                Bookings

            </button>

            {/* Header */}

            <header className="mb-5 flex flex-wrap items-center justify-between gap-4">

                <div>

                    <h1 className="text-2xl font-semibold tracking-tight sm:text-[30px]">

                        Availability & pricing

                    </h1>

                    <p className="mt-1 text-sm text-neutral-500">

                        Set when people can book you, and what your calls cost.

                    </p>

                </div>

                {activeTab === "availability" && (

                    <div className="flex flex-wrap items-center gap-3">

                        {/* Timezone */}

                        <div className="flex items-center gap-2 rounded-lg border border-neutral-200 px-3 py-3">

                            <Globe
                                size={16}
                                className="text-neutral-500"
                            />

                            <select
                                aria-label="Timezone"
                                value={data.settings.timezone}
                                disabled={saving}
                                onChange={event => {

                                    const timezone = event.target.value;

                                    setData(previous =>
                                        previous
                                            ? {
                                                ...previous,
                                                settings: {
                                                    ...previous.settings,
                                                    timezone
                                                }
                                            }
                                            : previous
                                    );

                                }}
                                className="cursor-pointer bg-white text-sm outline-none"
                            >

                                {!timezones.some(
                                    zone =>
                                        zone.value === data.settings.timezone
                                ) && (

                                    <option value={data.settings.timezone}>

                                        {data.settings.timezone}

                                    </option>

                                )}

                                {timezones.map(zone => (

                                    <option
                                        key={zone.value}
                                        value={zone.value}
                                    >

                                        {zone.label}

                                    </option>

                                ))}

                            </select>

                        </div>

                        {/* Save availability */}

                        <button
                            type="button"
                            onClick={() => void handleSave()}
                            disabled={
                                saving ||
                                (
                                    !hasChanges &&
                                    Boolean(
                                        data.settings.is_availability_configured
                                    )
                                )
                            }
                            className={`flex h-12 cursor-pointer items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium transition ${
                                saving
                                    ? "cursor-wait bg-[#34313D] text-white"
                                    : "bg-[#18181B] text-white hover:bg-neutral-700 disabled:cursor-not-allowed disabled:bg-[#E9E9E7] disabled:text-neutral-400"
                            }`}
                        >

                            {saving && (

                                <Loader2
                                    size={15}
                                    className="animate-spin"
                                />

                            )}

                            {saving
                                ? "Saving..."
                                : "Save availability"}

                        </button>

                    </div>

                )}

            </header>

            {/* Availability and Pricing tabs */}

            <div
                role="tablist"
                aria-label="Booking settings"
                className="mb-6 flex items-center gap-2 border-b border-neutral-200 pb-3"
            >

                <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "availability"}
                    disabled={saving}
                    onClick={() =>
                        handleTabChange("availability")
                    }
                    className={`flex min-h-10 cursor-pointer items-center gap-2 rounded-md px-3 py-2.5 text-xs font-medium transition sm:px-4 ${
                        activeTab === "availability"
                            ? "bg-[#18181B] text-white"
                            : "text-neutral-500 hover:bg-neutral-100"
                    }`}
                >

                    <CalendarDays size={15} />

                    Availability

                </button>

                <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "pricing"}
                    disabled={saving}
                    onClick={() =>
                        handleTabChange("pricing")
                    }
                    className={`flex min-h-10 cursor-pointer items-center gap-2 rounded-md px-3 py-2.5 text-xs font-medium transition sm:px-4 ${
                        activeTab === "pricing"
                            ? "bg-[#18181B] text-white"
                            : "text-neutral-500 hover:bg-neutral-100"
                    }`}
                >

                    <Wallet size={15} />

                    Pricing

                </button>

            </div>

            {/* Error message */}

            {error && !showUnsavedModal && (

                <div
                    role="alert"
                    className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600"
                >

                    {error}

                </div>

            )}

            {/* Availability content */}

            {activeTab === "availability" && (

                <fieldset
                    disabled={saving}
                    className="min-w-0"
                >

                    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(290px,1fr)]">

                        {/* Weekly hours */}

                        <WeeklySchedule
                            schedule={data.schedule}
                            onChange={schedule =>

                                setData(previous =>
                                    previous
                                        ? {
                                            ...previous,
                                            schedule
                                        }
                                        : previous
                                )

                            }
                        />

                        {/* Right column */}

                        <div className="space-y-5">

                            <UnavailableDays />

                            <BookingRules
                                settings={data.settings}
                                onChange={settings =>

                                    setData(previous =>
                                        previous
                                            ? {
                                                ...previous,
                                                settings
                                            }
                                            : previous
                                    )

                                }
                            />

                            {/* Barter collaborations */}

                            <section className="rounded-2xl border border-neutral-200 bg-white p-5">

                                <h2 className="text-base font-semibold">

                                    Barter collaborations

                                </h2>

                                <p className="mt-3 text-xs leading-5 text-neutral-500">

                                    Whether brands can offer you a
                                    product-exchange deal instead of
                                    a paid one — based on your
                                    Instagram follower count.

                                </p>

                                <p className="mt-3 text-sm font-medium">

                                    Eligibility not verified

                                </p>

                                <p className="mt-2 text-xs leading-5 text-neutral-500">

                                    AI never takes a barter call,
                                    even if your AI agent is on.
                                    You'll handle those yourself.

                                </p>

                            </section>

                        </div>

                    </div>

                </fieldset>

            )}

            {/* Pricing tab */}

            {activeTab === "pricing" && (

                <section className="min-w-0 rounded-2xl border border-neutral-200 bg-white p-4 sm:p-6">

                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-neutral-100">

                        <Wallet size={22} />

                    </div>

                    <h2 className="mt-4 text-lg font-semibold">

                        Call pricing

                    </h2>

                    <p className="mt-2 text-sm text-neutral-500">

                        Set your rates for video and audio calls.

                    </p>

                    <div className="mt-5 rounded-lg bg-neutral-50 p-4 text-sm text-neutral-500">

                        Pricing configuration will be available in the next implementation step.

                    </div>

                </section>

            )}

            {/* Figma-style green success toast */}

            {success && (

                <div
                    role="status"
                    className="fixed bottom-[max(1.75rem,env(safe-area-inset-bottom))] left-1/2 z-[90] flex w-max max-w-[calc(100vw-32px)] -translate-x-1/2 flex-wrap items-center gap-3 rounded-lg bg-[#2E8B63] px-4 py-3 text-white shadow-lg"
                >

                    <Check
                        size={17}
                        className="shrink-0"
                    />

                    <span className="text-xs font-medium">

                        Availability saved · Your booked calls stay as they are

                    </span>

                    <button
                        type="button"
                        onClick={() => setSuccess(false)}
                        aria-label="Dismiss notification"
                        className="cursor-pointer text-white/70 hover:text-white"
                    >

                        <X size={14} />

                    </button>

                </div>

            )}

            {/* Reusable unsaved changes modal */}

            <UnsavedChangesModal
                open={showUnsavedModal}
                mode={modalMode}
                saving={saving}
                error={error}
                onDiscard={handleDiscard}
                onSave={() => void handleSaveAndContinue()}
                onCancel={handleCancelNavigation}
            />

        </div>

    );

}
