"use client";

import { useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { authService } from "@/services/authService";
import { useAuthStore } from "@/store/authStore";
import type { User } from "@/types/auth";
import axios from "axios";

interface PasswordFormProps {
    email: string;
    isRegister?: boolean;
    onEditEmail: () => void;
    onForgotPassword: () => void;
    onSuccess: (user: User) => void;
}

export default function PasswordForm({
    email,
    isRegister = false,
    onEditEmail,
    onForgotPassword,
    onSuccess
}: PasswordFormProps) {

    const setUser = useAuthStore((state) => state.setUser);

    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [touched, setTouched] = useState(false);

    // Password validation
    const passwordBytes =
        new TextEncoder().encode(password).length;

    const isValid = isRegister
        ? password.length >= 8 && passwordBytes <= 72
        : password.length > 0;

    let validationError = "";

    if (isRegister && touched) {

        if (password.length < 8) {
            validationError =
                "Password must contain at least 8 characters.";
        } else if (passwordBytes > 72) {
            validationError =
                "Password must not exceed 72 bytes.";
        }

    }

    const displayError = validationError || error;

    const handleSubmit = async (e: React.FormEvent) => {

        e.preventDefault();

        if (loading) return;

        setTouched(true);
        setError("");

        if (!isValid) return;

        setLoading(true);

        try {

            const response = isRegister
                ? await authService.register({ email, password })
                : await authService.login({ email, password });

            if (!response.success || !response.user) {

                setError(
                    response.message || "Authentication failed."
                );

                return;
            }

            setUser(response.user);

            onSuccess(response.user);

        } catch (err) {

            if (axios.isAxiosError(err)) {

                if (
                    !isRegister &&
                    err.response?.status === 401
                ) {
                    setError(
                        "Incorrect password. Please try again."
                    );
                } else {
                    setError(
                        err.response?.data?.message ||
                        "Unable to continue. Please try again."
                    );
                }

            } else {

                setError("Something went wrong.");

            }

        } finally {

            setLoading(false);

        }
    };

    return (

        <form
            noValidate
            onSubmit={handleSubmit}
            className="space-y-5"
        >

            {/* Selected email */}
            <div className="flex items-center justify-between gap-3 rounded-md bg-[#F1F1EE] px-4 py-3">

                <span className="min-w-0 truncate text-sm text-neutral-700">
                    {email}
                </span>

                <button
                    type="button"
                    onClick={onEditEmail}
                    disabled={loading}
                    className="cursor-pointer text-sm font-semibold text-neutral-900 hover:underline"
                >
                    Edit
                </button>

            </div>

            {/* Heading */}
            <div>

                <h2 className="text-lg font-semibold text-neutral-900">
                    {isRegister
                        ? "Create a password"
                        : "Enter your password"}
                </h2>

                <p className="mt-1 text-sm text-neutral-500">
                    {isRegister
                        ? "You're creating a new Creators.app account."
                        : "Welcome back! Enter your password to continue."}
                </p>

            </div>

            {/* Password input */}
            <div>

                <div className="relative">

                    <input
                        type={showPassword ? "text" : "password"}
                        value={password}
                        disabled={loading}
                        onChange={(e) => {

                            setPassword(e.target.value);
                            setError("");

                            if (isRegister) {
                                setTouched(true);
                            }

                        }}
                        onBlur={() => {
                            if (password) {
                                setTouched(true);
                            }
                        }}
                        placeholder={
                            isRegister
                                ? "Create a password"
                                : "Enter your password"
                        }
                        autoComplete={
                            isRegister
                                ? "new-password"
                                : "current-password"
                        }
                        aria-label="Password"
                        aria-invalid={Boolean(displayError)}
                        aria-describedby={
                            displayError
                                ? "password-error"
                                : isRegister
                                    ? "password-hint"
                                    : undefined
                        }
                        required
                        className={`h-12 w-full rounded-md border px-4 pr-12 text-sm outline-none transition ${
                            displayError
                                ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                                : "border-neutral-200 focus:border-neutral-500"
                        }`}
                    />

                    <button
                        type="button"
                        aria-label={
                            showPassword
                                ? "Hide password"
                                : "Show password"
                        }
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-neutral-500"
                    >
                        {showPassword
                            ? <EyeOff size={18} />
                            : <Eye size={18} />}
                    </button>

                </div>

                {/* Inline error */}
                {displayError && (
                    <p
                        id="password-error"
                        role="alert"
                        className="mt-1.5 text-xs text-red-500"
                    >
                        {displayError}
                    </p>
                )}

                {/* Password requirements */}
                {isRegister && !displayError && (
                    <p
                        id="password-hint"
                        className="mt-2 text-xs text-neutral-500"
                    >
                        Use at least 8 characters for your password.
                    </p>
                )}

                {/* Forgot password */}
                {!isRegister && (
                    <div className="mt-2 text-right">

                        <button
                            type="button"
                            onClick={onForgotPassword}
                            disabled={loading}
                            className="cursor-pointer text-xs font-medium hover:underline"
                        >
                            Forgot password?
                        </button>

                    </div>
                )}

            </div>

            {/* Submit button */}
            <button
                type="submit"
                disabled={!isValid || loading}
                className="flex h-12 w-full cursor-pointer items-center justify-center rounded-md bg-[#171717] text-sm font-medium text-white transition hover:bg-neutral-700 disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-400"
            >
                {loading ? (
                    <Loader2
                        size={18}
                        className="animate-spin"
                    />
                ) : isRegister ? (
                    "Create Account"
                ) : (
                    "Log In"
                )}
            </button>

        </form>

    );
}