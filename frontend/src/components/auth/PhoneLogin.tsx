"use client";

import { useState } from "react";
import axios from "axios";
import { Loader2 } from "lucide-react";
import { authService } from "@/services/authService";

interface PhoneLoginProps {
    onUseEmail: () => void;
    onCodeSent: (phone: string) => void;
}

export default function PhoneLogin({
    onUseEmail,
    onCodeSent
}: PhoneLoginProps) {

    const [phone, setPhone] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const isValid = /^[6-9]\d{9}$/.test(phone);

    const handleSendCode = async () => {
        if (!isValid || loading) return;

        try {
            setLoading(true);
            setError("");

            const fullPhone = `+91${phone}`;

            const response = await authService.sendOTP(fullPhone);

            if (response.success) {
                onCodeSent(fullPhone);
            } else {
                setError(response.message || "Unable to send code.");
            }

        } catch (err) {
            setError(
                axios.isAxiosError(err)
                    ? err.response?.data?.message ||
                      "Unable to send verification code."
                    : "Something went wrong."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <form
            className="w-full space-y-5"
            onSubmit={(e) => {
                e.preventDefault();
                handleSendCode();
            }}
        >
            <div className="flex items-center justify-between">
                <label
                    htmlFor="phone"
                    className="text-sm font-medium"
                >
                    Mobile number
                </label>

                <button
                    type="button"
                    onClick={onUseEmail}
                    disabled={loading}
                    className="text-sm text-neutral-600 underline"
                >
                    Use Email
                </button>
            </div>

            <div className="flex items-center rounded-xl border border-neutral-300 focus-within:border-black">
                <div className="flex items-center gap-2 border-r px-3 py-3">
                    <span>🇮🇳</span>
                    <span className="text-sm">+91</span>
                </div>

                <input
                    id="phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    placeholder="Enter mobile number"
                    value={phone}
                    disabled={loading}
                    maxLength={10}
                    onChange={(e) => {
                        setPhone(
                            e.target.value
                                .replace(/\D/g, "")
                                .slice(0, 10)
                        );
                        setError("");
                    }}
                    className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm outline-none"
                />
            </div>

            {error && (
                <p role="alert" className="text-sm text-red-500">
                    {error}
                </p>
            )}

            <button
                type="submit"
                disabled={!isValid || loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-black py-3 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-500"
            >
                {loading ? (
                    <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Sending Code...
                    </>
                ) : (
                    "Send Code"
                )}
            </button>
        </form>
    );
}