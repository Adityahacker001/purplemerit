"use client";

import { useState } from "react";
import { Loader2, Smartphone } from "lucide-react";
import { authService } from "@/services/authService";
import axios from "axios";

interface EmailLoginProps {
    onContinue: (email: string, exists: boolean) => void;
    onUseMobile: () => void;
}

export default function EmailLogin({
    onContinue,
    onUseMobile
}: EmailLoginProps) {

    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [touched, setTouched] = useState(false);

    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        email.trim()
    );

    const validationError =
        touched && !isValidEmail
            ? "Please enter a valid email address."
            : "";

    const displayError = validationError || error;

    const handleSubmit = async (e: React.FormEvent) => {

        e.preventDefault();

        if (loading) return;

        setTouched(true);
        setError("");

        if (!isValidEmail) return;

        setLoading(true);

        try {

            const normalizedEmail =
                email.trim().toLowerCase();

            const response = await authService.checkEmail(
                normalizedEmail
            );

            onContinue(normalizedEmail, response.exists);

        } catch (error) {

            setError(
                axios.isAxiosError(error)
                    ? error.response?.data?.message ||
                      "Unable to continue. Please try again."
                    : "Something went wrong."
            );

        } finally {

            setLoading(false);

        }
    };

    return (
        <form
            noValidate
            onSubmit={handleSubmit}
            className="space-y-4"
        >

            <div className="flex items-center justify-between gap-2">

                <label
                    htmlFor="auth-email"
                    className="text-sm font-medium text-neutral-900"
                >
                    Email
                </label>

                <button
                    type="button"
                    onClick={onUseMobile}
                    disabled={loading}
                    className="flex cursor-pointer items-center gap-1.5 text-xs font-medium text-neutral-600 hover:text-black"
                >
                    <Smartphone size={14} />
                    Use Mobile Number
                </button>

            </div>

            <div>

                <input
                    id="auth-email"
                    type="email"
                    value={email}
                    disabled={loading}
                    onChange={(e) => {
                        setEmail(e.target.value);
                        setError("");
                    }}
                    onBlur={() => {
                        if (email.trim()) {
                            setTouched(true);
                        }
                    }}
                    placeholder="you@email.com"
                    autoComplete="email"
                    required
                    aria-invalid={Boolean(displayError)}
                    aria-describedby={
                        displayError ? "email-error" : undefined
                    }
                    className={`h-12 w-full rounded-lg border bg-white px-4 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 ${
                        displayError
                            ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                            : "border-neutral-200 focus:border-neutral-500 focus:ring-1 focus:ring-neutral-200"
                    }`}
                />

                {displayError && (
                    <p
                        id="email-error"
                        role="alert"
                        className="mt-1.5 text-xs text-red-500"
                    >
                        {displayError}
                    </p>
                )}

            </div>

            <button
                type="submit"
                disabled={!email.trim() || loading}
                className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#202020] text-sm font-medium text-white transition hover:bg-neutral-700 disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-400"
            >
                {loading ? (
                    <Loader2
                        size={18}
                        className="animate-spin"
                    />
                ) : (
                    "Continue with Email"
                )}
            </button>

        </form>
    );
}