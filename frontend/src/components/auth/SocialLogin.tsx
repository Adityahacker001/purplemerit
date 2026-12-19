"use client";

import { useState } from "react";

export default function SocialLogin() {

    const [message, setMessage] = useState("");

    return (
        <div className="space-y-3">

            {/* Google sign in */}
            <button
                type="button"
                onClick={() => setMessage(
                    "Google sign-in is not configured yet."
                )}
                className="flex h-11 w-full items-center justify-center gap-3 rounded-lg border border-neutral-200 bg-white text-sm font-medium text-neutral-800 transition hover:bg-neutral-50"
            >
                <svg width="19" height="19" viewBox="0 0 48 48">
                    <path
                        fill="#4285F4"
                        d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5h6.6c3.9-3.6 6.1-8.7 6.1-14.9z"
                    />
                    <path
                        fill="#34A853"
                        d="M24 44c5.5 0 10.1-1.8 13.5-4.6l-6.6-5c-1.8 1.2-4.1 1.9-6.9 1.9-5.3 0-9.8-3.6-11.4-8.4H5.8V33A20 20 0 0 0 24 44z"
                    />
                    <path
                        fill="#FBBC05"
                        d="M12.6 27.9a12 12 0 0 1 0-7.8V15H5.8a20 20 0 0 0 0 18z"
                    />
                    <path
                        fill="#EA4335"
                        d="M24 11.7c3 0 5.7 1 7.8 3l5.8-5.8A19.2 19.2 0 0 0 24 4 20 20 0 0 0 5.8 15l6.8 5.1c1.6-4.8 6.1-8.4 11.4-8.4z"
                    />
                </svg>

                Sign in with Google
            </button>

            {/* Apple sign in */}
            <button
                type="button"
                onClick={() => setMessage(
                    "Apple sign-in is not configured yet."
                )}
                className="flex h-11 w-full items-center justify-center gap-3 rounded-lg border border-neutral-200 bg-white text-sm font-medium text-neutral-800 transition hover:bg-neutral-50"
            >
                <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                >
                    <path d="M17.1 12.3c0-2 1.7-3 1.8-3.1-1-1.5-2.6-1.7-3.2-1.7-1.4-.2-2.7.8-3.4.8-.7 0-1.8-.8-3-.8C7.8 7.6 6.4 8.4 5.6 9.7c-1.6 2.8-.4 6.9 1.1 9.1.8 1.1 1.7 2.3 2.9 2.2 1.2 0 1.6-.7 3-.7s1.8.7 3 .7c1.3 0 2.1-1.1 2.9-2.2.9-1.3 1.3-2.5 1.3-2.6-.1 0-2.7-1-2.7-3.9zM14.8 5.9c.6-.8 1-1.8.9-2.9-.9 0-2 .6-2.7 1.4-.6.7-1.1 1.7-1 2.7 1 .1 2.1-.5 2.8-1.2z"/>
                </svg>

                Sign in with Apple
            </button>

            {message && (
                <p role="status" className="text-center text-xs text-neutral-500">
                    {message}
                </p>
            )}

        </div>
    );
}