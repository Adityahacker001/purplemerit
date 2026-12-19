"use client";

import { useEffect, useState } from "react";

import Link from "next/link";

import {
    Asterisk,
    CheckCircle2,
    Eye,
    EyeOff,
    Loader2
} from "lucide-react";

import axios from "axios";
import api from "@/services/api";

export default function ResetPasswordForm() {

    const [token, setToken] = useState("");
    const [ready, setReady] = useState(false);

    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");

    const [visible, setVisible] = useState(false);
    const [confirmVisible, setConfirmVisible] = useState(false);

    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");

    // =====================================
    // Read reset token from URL
    // =====================================

    useEffect(() => {

        const readToken = () => {

            const params = new URLSearchParams(
                window.location.hash.slice(1)
            );

            const value = params.get("token") || "";

            setToken(value);
            setReady(true);

        };

        readToken();

        window.addEventListener("hashchange", readToken);

        return () => {
            window.removeEventListener(
                "hashchange",
                readToken
            );
        };

    }, []);

    // Validate token format

    const valid = /^[a-f0-9]{64}$/.test(token);

    const isPasswordValid =
        password.length >= 8 &&
        new TextEncoder().encode(password).length <= 72;

    // =====================================
    // Reset password
    // =====================================

    const submit = async (e: React.FormEvent) => {

        e.preventDefault();

        if (saving) return;

        setError("");

        if (!valid) {
            setError(
                "Invalid reset link. Request a new password reset link."
            );
            return;
        }

        if (!isPasswordValid) {
            setError(
                "Password must contain at least 8 characters and at most 72 UTF-8 bytes."
            );
            return;
        }

        if (password !== confirm) {
            setError("Passwords do not match.");
            return;
        }

        setSaving(true);

        try {

            const { data } = await api.post(
                "/auth/reset-password",
                {
                    token,
                    password
                }
            );

            if (!data.success) {
                setError(
                    data.message || "Unable to reset password."
                );
                return;
            }

            // Remove token ONLY after successful reset

            window.history.replaceState(
                window.history.state,
                "",
                window.location.pathname +
                window.location.search
            );

            setToken("");
            setPassword("");
            setConfirm("");
            setSuccess(true);

        } catch (err) {

            if (axios.isAxiosError(err)) {

                setError(
                    err.response?.data?.message ||
                    "Unable to reset password. Please try again."
                );

            } else {

                setError(
                    "Something went wrong. Please try again."
                );

            }

        } finally {

            setSaving(false);

        }
    };

    return (

        <main className="flex min-h-screen items-center justify-center bg-[#F7F7F6] px-4 py-8 text-neutral-900">

            <section className="w-full max-w-[440px] rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm">

                {/* Logo and heading */}

                <div className="mb-6 text-center">

                    <Asterisk
                        size={40}
                        strokeWidth={2.5}
                        className="mx-auto mb-4"
                    />

                    <h1 className="text-2xl font-semibold tracking-tight">

                        {success
                            ? "Password reset successfully"
                            : "Create a new password"}

                    </h1>

                    <p className="mt-2 text-sm text-neutral-500">

                        {success
                            ? "Sign in with your new password."
                            : "Choose a secure password for your account."}

                    </p>

                </div>

                {/* Loading state */}

                {!ready ? (

                    <div className="flex justify-center py-5">

                        <Loader2
                            size={25}
                            className="animate-spin text-neutral-500"
                        />

                    </div>

                ) : success ? (

                    /* Password reset successful */

                    <div className="space-y-5 text-center">

                        <CheckCircle2
                            size={48}
                            strokeWidth={1.8}
                            className="mx-auto text-green-600"
                        />

                        <p className="text-sm text-neutral-500">
                            Your password has been changed successfully.
                            You can now log in using your new password.
                        </p>

                        <Link
                            href="/"
                            className="flex h-12 items-center justify-center rounded-lg bg-[#18181B] text-sm font-medium text-white transition hover:bg-neutral-700"
                        >
                            Back to login
                        </Link>

                    </div>

                ) : !valid ? (

                    /* Invalid reset link */

                    <div className="space-y-4">

                        <p
                            role="alert"
                            className="text-center text-sm leading-6 text-red-600"
                        >
                            Invalid reset link. Open your original
                            email again or request a new link.
                        </p>

                        <Link
                            href="/"
                            className="flex h-12 items-center justify-center rounded-lg bg-[#18181B] text-sm font-medium text-white transition hover:bg-neutral-700"
                        >
                            Back to login
                        </Link>

                    </div>

                ) : (

                    /* Reset password form */

                    <form
                        onSubmit={submit}
                        className="space-y-5"
                    >

                        {/* New password */}

                        <div>

                            <label
                                htmlFor="new-password"
                                className="mb-2 block text-sm font-medium"
                            >
                                New password
                            </label>

                            <div className="relative">

                                <input
                                    id="new-password"
                                    type={
                                        visible
                                            ? "text"
                                            : "password"
                                    }
                                    value={password}
                                    onChange={(e) => {
                                        setPassword(e.target.value);
                                        setError("");
                                    }}
                                    placeholder="At least 8 characters"
                                    autoComplete="new-password"
                                    minLength={8}
                                    required
                                    disabled={saving}
                                    className="h-12 w-full rounded-lg border border-neutral-200 px-4 pr-12 text-sm outline-none transition placeholder:text-neutral-400 focus:border-neutral-500 focus:ring-2 focus:ring-neutral-100"
                                />

                                <button
                                    type="button"
                                    aria-label={
                                        visible
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                    onClick={() =>
                                        setVisible(!visible)
                                    }
                                    className="absolute inset-y-0 right-4 flex cursor-pointer items-center text-neutral-500 hover:text-black"
                                >

                                    {visible
                                        ? <EyeOff size={18} />
                                        : <Eye size={18} />}

                                </button>

                            </div>

                            <p className="mt-2 text-xs text-neutral-500">
                                Use at least 8 characters.
                            </p>

                        </div>

                        {/* Confirm password */}

                        <div>

                            <label
                                htmlFor="confirm-password"
                                className="mb-2 block text-sm font-medium"
                            >
                                Confirm password
                            </label>

                            <div className="relative">

                                <input
                                    id="confirm-password"
                                    type={
                                        confirmVisible
                                            ? "text"
                                            : "password"
                                    }
                                    value={confirm}
                                    onChange={(e) => {
                                        setConfirm(e.target.value);
                                        setError("");
                                    }}
                                    placeholder="Enter password again"
                                    autoComplete="new-password"
                                    required
                                    disabled={saving}
                                    className="h-12 w-full rounded-lg border border-neutral-200 px-4 pr-12 text-sm outline-none transition placeholder:text-neutral-400 focus:border-neutral-500 focus:ring-2 focus:ring-neutral-100"
                                />

                                <button
                                    type="button"
                                    aria-label={
                                        confirmVisible
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                    onClick={() =>
                                        setConfirmVisible(!confirmVisible)
                                    }
                                    className="absolute inset-y-0 right-4 flex cursor-pointer items-center text-neutral-500 hover:text-black"
                                >

                                    {confirmVisible
                                        ? <EyeOff size={18} />
                                        : <Eye size={18} />}

                                </button>

                            </div>

                            {confirm && password !== confirm && (

                                <p className="mt-2 text-xs text-red-500">
                                    Passwords do not match.
                                </p>

                            )}

                        </div>

                        {/* Error message */}

                        {error && (

                            <div
                                role="alert"
                                className="rounded-lg border border-red-100 bg-red-50 p-3 text-xs leading-5 text-red-600"
                            >
                                {error}
                            </div>

                        )}

                        {/* Submit button */}

                        <button
                            type="submit"
                            disabled={
                                saving ||
                                !isPasswordValid ||
                                !confirm ||
                                password !== confirm
                            }
                            className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#18181B] text-sm font-medium text-white transition hover:bg-neutral-700 disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-400"
                        >

                            {saving ? (

                                <>
                                    <Loader2
                                        size={16}
                                        className="animate-spin"
                                    />
                                    Resetting...
                                </>

                            ) : (

                                "Reset password"

                            )}

                        </button>

                        <div className="text-center">

                            <Link
                                href="/"
                                className="text-xs font-medium text-neutral-500 hover:text-black hover:underline"
                            >
                                Back to login
                            </Link>

                        </div>

                    </form>

                )}

            </section>

        </main>

    );

}