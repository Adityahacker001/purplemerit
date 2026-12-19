
"use client";

import { Loader2 } from "lucide-react";

interface Props {
    open: boolean;
    mode?: "navigation" | "tab";
    saving?: boolean;
    error?: string;
    onDiscard: () => void;
    onSave: () => void;
    onCancel: () => void;
}

export default function UnsavedChangesModal({
    open,
    mode = "navigation",
    saving = false,
    error,
    onDiscard,
    onSave,
    onCancel
}: Props) {

    if (!open) return null;

    const isTabSwitch = mode === "tab";

    return (

        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4"
            onClick={() => {
                if (!saving) onCancel();
            }}
        >

            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="unsaved-title"
                onClick={e => e.stopPropagation()}
                className="w-full max-w-[380px] rounded-2xl bg-white p-6 shadow-xl"
            >

                {/* Heading */}

                <h2
                    id="unsaved-title"
                    className="text-base font-semibold tracking-tight text-[#18181B]"
                >
                    Save changes to availability?
                </h2>

                {/* Description */}

                <p className="mt-2 text-xs leading-5 text-neutral-500">

                    {isTabSwitch
                        ? "You changed your weekly hours. Save them before you switch to Pricing, or they'll be lost."
                        : "You changed your weekly hours. If you leave now, these changes won't be saved."
                    }

                </p>

                {/* Error message */}

                {error && (

                    <p
                        role="alert"
                        className="mt-3 rounded-md bg-red-50 p-2 text-xs text-red-600"
                    >
                        {error}
                    </p>

                )}

                {/* Action buttons */}

                <div className="mt-5 grid grid-cols-2 gap-2">

                    <button
                        type="button"
                        disabled={saving}
                        onClick={onDiscard}
                        className="h-10 cursor-pointer rounded-lg border border-neutral-200 bg-white text-xs font-medium text-[#18181B] hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Discard
                    </button>

                    <button
                        type="button"
                        disabled={saving}
                        onClick={onSave}
                        className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#18181B] text-xs font-medium text-white hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >

                        {saving ? (

                            <>
                                <Loader2
                                    size={14}
                                    className="animate-spin"
                                />

                                Saving...
                            </>

                        ) : isTabSwitch ? (

                            "Save availability"

                        ) : (

                            "Save and leave"

                        )}

                    </button>

                </div>

                {/* Stay on current page */}

                <button
                    type="button"
                    disabled={saving}
                    onClick={onCancel}
                    className="mt-3 w-full cursor-pointer rounded-md py-2 text-xs font-medium text-neutral-600 hover:bg-neutral-50 hover:text-black disabled:cursor-not-allowed disabled:opacity-50"
                >

                    {isTabSwitch
                        ? "Stay on Availability"
                        : "Keep editing"
                    }

                </button>

            </div>

        </div>

    );

}
