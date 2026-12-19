"use client";

import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { Smartphone, Loader2 } from "lucide-react";
import { authService } from "@/services/authService";
import type { User } from "@/types/auth";

interface OTPVerificationProps {
    phone: string;
    onSuccess: (user: User) => void;
}

export default function OTPVerification({
    phone,
    onSuccess
}: OTPVerificationProps) {

    const [otp, setOtp] = useState<string[]>(
        Array(6).fill("")
    );

    const [countdown, setCountdown] = useState(30);
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

    const code = otp.join("");
    const isComplete = /^\d{6}$/.test(code);

    // Automatically focus first input
    useEffect(() => {
        inputRefs.current[0]?.focus();
    }, []);

    // Resend countdown
    useEffect(() => {

        if (countdown <= 0) return;

        const timer = setTimeout(() => {
            setCountdown((prev) => prev - 1);
        }, 1000);

        return () => clearTimeout(timer);

    }, [countdown]);

    // Handle OTP input
    const handleChange = (
        index: number,
        value: string
    ) => {

        if (!/^\d*$/.test(value)) return;

        const newOtp = [...otp];

        newOtp[index] = value.slice(-1);

        setOtp(newOtp);
        setError("");
        setMessage("");

        if (value && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    // Handle backspace and arrow keys
    const handleKeyDown = (
        index: number,
        e: React.KeyboardEvent<HTMLInputElement>
    ) => {

        if (e.key === "Backspace") {
            if (!otp[index] && index > 0) {
                inputRefs.current[index - 1]?.focus();
            }
        }

        if (e.key === "ArrowLeft" && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }

        if (e.key === "ArrowRight" && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    // Paste complete OTP
    const handlePaste = (
        e: React.ClipboardEvent<HTMLInputElement>
    ) => {

        e.preventDefault();

        const pastedCode = e.clipboardData
            .getData("text")
            .replace(/\D/g, "")
            .slice(0, 6);

        if (!pastedCode) return;

        const newOtp = Array(6).fill("");

        pastedCode.split("").forEach((digit, index) => {
            newOtp[index] = digit;
        });

        setOtp(newOtp);
        setError("");
        setMessage("");

        inputRefs.current[
            Math.min(pastedCode.length, 5)
        ]?.focus();
    };

    // Verify OTP using backend
    const handleVerify = async () => {

        if (!isComplete || loading || resending) return;

        try {

            setLoading(true);
            setError("");
            setMessage("");

            const response = await authService.verifyOTP(
                phone,
                code
            );

            if (response.success && response.user) {

                onSuccess(response.user);

            } else {

                setError(
                    response.message ||
                    "Incorrect verification code. Please try again."
                );

            }

        } catch (err) {

            if (axios.isAxiosError(err)) {

                const status = err.response?.status;
                const backendMessage =
                    err.response?.data?.message;

                if (status === 401) {

                    setError(
                        "Incorrect verification code. Please try again."
                    );

                } else if (status === 429) {

                    setError(
                        "Too many attempts. Please try again later."
                    );

                } else {

                    setError(
                        backendMessage ||
                        "Unable to verify code. Please try again."
                    );

                }

            } else {

                setError("Something went wrong. Please try again.");

            }

        } finally {

            setLoading(false);

        }
    };

    // Resend OTP
    const handleResend = async () => {

        if (countdown > 0 || resending || loading) return;

        try {

            setResending(true);
            setError("");
            setMessage("");

            const response = await authService.sendOTP(phone);

            if (response.success) {

                setOtp(Array(6).fill(""));
                setCountdown(30);

                setMessage(
                    "Verification code sent successfully."
                );

            } else {

                setError(
                    response.message ||
                    "Unable to resend code."
                );

            }

        } catch (err) {

            setError(
                axios.isAxiosError(err)
                    ? err.response?.data?.message ||
                      "Unable to resend code."
                    : "Something went wrong."
            );

        } finally {

            setResending(false);

        }
    };

    // Focus first input after successful resend
    useEffect(() => {

        if (message && !resending) {
            inputRefs.current[0]?.focus();
        }

    }, [message, resending]);

    return (

        <form
            noValidate
            className="w-full space-y-6"
            onSubmit={(e) => {
                e.preventDefault();
                handleVerify();
            }}
        >

            {/* Header */}
            <div className="flex flex-col items-center text-center">

                <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#F3F3F0]">

                    <Smartphone
                        size={30}
                        strokeWidth={1.8}
                    />

                </div>

                <h2 className="text-xl font-semibold tracking-tight">
                    Enter verification code
                </h2>

                <p className="mt-2 text-sm text-neutral-500">
                    Enter the six-digit code sent to
                </p>

                <p className="mt-1 text-sm font-medium">
                    {phone}
                </p>

            </div>

            {/* OTP input boxes */}
            <div>

                <div className="flex justify-center gap-2 sm:gap-3">

                    {otp.map((digit, index) => (

                        <input
                            key={index}

                            ref={(el) => {
                                inputRefs.current[index] = el;
                            }}

                            type="text"
                            inputMode="numeric"

                            autoComplete={
                                index === 0
                                    ? "one-time-code"
                                    : "off"
                            }

                            aria-label={`OTP digit ${index + 1}`}

                            aria-invalid={Boolean(error)}

                            aria-describedby={
                                error ? "otp-error" : undefined
                            }

                            maxLength={1}
                            value={digit}

                            disabled={loading || resending}

                            onChange={(e) =>
                                handleChange(index, e.target.value)
                            }

                            onKeyDown={(e) =>
                                handleKeyDown(index, e)
                            }

                            onPaste={handlePaste}

                            onFocus={(e) => e.target.select()}

                            className={`
                                h-12 w-10
                                sm:h-14 sm:w-12
                                rounded-lg border
                                text-center text-xl font-semibold
                                outline-none transition
                                disabled:opacity-60
                                ${
                                    error
                                        ? "border-red-500 bg-red-50/30 text-red-600 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                                        : "border-neutral-300 bg-white text-neutral-900 focus:border-black focus:ring-1 focus:ring-black"
                                }
                            `}
                        />

                    ))}

                </div>

                {/* Error message */}
                {error && (

                    <p
                        id="otp-error"
                        role="alert"
                        className="mt-3 text-center text-xs font-medium text-red-500"
                    >
                        {error}
                    </p>

                )}

                {/* Success message */}
                {message && (

                    <p
                        role="status"
                        className="mt-3 text-center text-xs text-green-600"
                    >
                        {message}
                    </p>

                )}

            </div>

            {/* Resend OTP */}
            <div className="text-center text-sm text-neutral-500">

                {countdown > 0 ? (

                    <p>
                        Resend code in 00:
                        {String(countdown).padStart(2, "0")}
                    </p>

                ) : (

                    <button
                        type="button"
                        onClick={handleResend}
                        disabled={resending || loading}
                        className="cursor-pointer font-medium text-black underline disabled:cursor-not-allowed disabled:opacity-50"
                    >

                        {resending
                            ? "Sending..."
                            : "Resend Code"
                        }

                    </button>

                )}

            </div>

            {/* Verify button */}
            <button
                type="submit"

                disabled={
                    !isComplete || loading || resending
                }

                className="
                    flex h-12 w-full
                    cursor-pointer
                    items-center justify-center gap-2
                    rounded-lg bg-black
                    text-sm font-medium text-white
                    transition
                    hover:bg-neutral-800
                    disabled:cursor-not-allowed
                    disabled:bg-neutral-200
                    disabled:text-neutral-400
                "
            >

                {loading ? (

                    <>
                        <Loader2
                            className="h-4 w-4 animate-spin"
                        />
                        Verifying...
                    </>

                ) : (

                    "Verify"

                )}

            </button>

        </form>

    );
}