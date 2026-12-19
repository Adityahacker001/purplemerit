"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";
import axios from "axios";

import ProfileImageUpload from "./ProfileImageUpload";
import { profileService } from "@/services/profileService";
import { authService } from "@/services/authService";
import { useAuthStore } from "@/store/authStore";

export default function ProfileForm() {

    const router = useRouter();
    const setUser = useAuthStore(state => state.setUser);

    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [username, setUsername] = useState("");

    const [profileImage, setProfileImage] =
        useState<Blob | null>(null);

    const [usernameStatus, setUsernameStatus] = useState<
        "idle" | "checking" | "available" | "taken" | "error"
    >("idle");

    const [checkedUsername, setCheckedUsername] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const validUsername = /^[a-z0-9_]{3,30}$/.test(username);

    // Check username after user stops typing
    useEffect(() => {

        if (!validUsername) {
            setUsernameStatus("idle");
            return;
        }

        let cancelled = false;

        setUsernameStatus("checking");

        const timer = setTimeout(async () => {

            try {
                const response =
                    await profileService.checkUsername(username);

                if (!cancelled) {
                    setCheckedUsername(username);

                    setUsernameStatus(
                        !response.success
                            ? "error"
                            : response.available
                                ? "available"
                                : "taken"
                    );
                }

            } catch {
                if (!cancelled) {
                    setUsernameStatus("error");
                }
            }

        }, 500);

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };

    }, [username, validUsername]);

    const isValid =
        firstName.trim().length > 0 &&
        lastName.trim().length > 0 &&
        `${firstName.trim()} ${lastName.trim()}`.length <= 100 &&
        validUsername &&
        checkedUsername === username &&
        usernameStatus === "available";

    const handleSubmit = async (e: React.FormEvent) => {

        e.preventDefault();

        if (!isValid || loading) return;

        setLoading(true);
        setError("");

        try {
            const response = await profileService.completeProfile({
                firstName,
                lastName,
                username,
                profileImage
            });

            if (!response.success) {
                setError(response.message || "Profile creation failed.");
                return;
            }

            // Refresh authenticated user state
            try {
                const auth = await authService.getMe();

                if (auth.success) {
                    setUser(auth.user);
                }
            } catch {
                // Profile is already saved in the database.
            }

            router.replace("/customize");

        } catch (error) {

            setError(
                axios.isAxiosError(error)
                    ? error.response?.data?.message ||
                      "Unable to save profile."
                    : "Something went wrong."
            );

        } finally {
            setLoading(false);
        }
    };

    const inputClass =
        "h-12 w-full rounded-md border border-neutral-200 px-3 text-sm outline-none transition focus:border-neutral-500";

    return (
        <form onSubmit={handleSubmit} className="space-y-5">

            <ProfileImageUpload
                onChange={setProfileImage}
            />

            <div className="grid grid-cols-2 gap-3">

                <div className="space-y-2">

                    <label
                        htmlFor="firstName"
                        className="text-sm font-medium"
                    >
                        First name
                    </label>

                    <input
                        id="firstName"
                        value={firstName}
                        onChange={e =>
                            setFirstName(e.target.value)
                        }
                        placeholder="First name"
                        maxLength={49}
                        required
                        className={inputClass}
                    />

                </div>

                <div className="space-y-2">

                    <label
                        htmlFor="lastName"
                        className="text-sm font-medium"
                    >
                        Last name
                    </label>

                    <input
                        id="lastName"
                        value={lastName}
                        onChange={e =>
                            setLastName(e.target.value)
                        }
                        placeholder="Last name"
                        maxLength={50}
                        required
                        className={inputClass}
                    />

                </div>

            </div>

            <div className="space-y-2">

                <label
                    htmlFor="username"
                    className="text-sm font-medium"
                >
                    Username
                </label>

                <div className="relative">

                    <input
                        id="username"
                        value={username}
                        onChange={e => {
                            setUsername(e.target.value.toLowerCase());
                            setUsernameStatus("idle");
                            setCheckedUsername("");
                        }}
                        placeholder="Choose a username"
                        maxLength={30}
                        required
                        className={`${inputClass} pr-10`}
                    />

                    {usernameStatus === "checking" && (
                        <Loader2
                            size={17}
                            className="absolute right-3 top-4 animate-spin text-neutral-400"
                        />
                    )}

                    {usernameStatus === "available" && (
                        <CheckCircle2
                            size={17}
                            className="absolute right-3 top-4 text-green-600"
                        />
                    )}

                </div>

                {username && !validUsername && (
                    <p className="text-xs text-red-500">
                        Use 3–30 lowercase letters, numbers or underscores.
                    </p>
                )}

                {usernameStatus === "taken" && (
                    <p className="text-xs text-red-500">
                        This username is already taken.
                    </p>
                )}

                {usernameStatus === "available" && (
                    <p className="text-xs text-green-600">
                        Username is available.
                    </p>
                )}

                {usernameStatus === "error" && (
                    <p className="text-xs text-red-500">
                        Unable to check username. Edit it to retry.
                    </p>
                )}

                <p className="text-center text-xs text-neutral-500">
                    creators.app/{username || "username"}
                </p>

            </div>

            {error && (
                <p role="alert" className="text-sm text-red-500">
                    {error}
                </p>
            )}

            <button
                type="submit"
                disabled={!isValid || loading}
                className="flex h-12 w-full items-center justify-center rounded-md bg-[#171717] text-sm font-medium text-white transition hover:bg-neutral-700 disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-400"
            >
                {loading ? (
                    <Loader2
                        size={18}
                        className="animate-spin"
                    />
                ) : (
                    "Continue"
                )}
            </button>

        </form>
    );
}