"use client";

import { useState } from "react";
import { Mail, Loader2, CheckCircle2 } from "lucide-react";
import axios from "axios";
import api from "@/services/api";

interface Props {
    email?: string;
    onBack?: () => void;
}
export default function ForgotPassword({ email: initialEmail = "", onBack }: Props) {
    const [email,setEmail] = useState(initialEmail);
    const [sending,setSending] = useState(false);
    const [sent,setSent] = useState(false);
    const [error,setError] = useState("");
    const submit = async (e:React.FormEvent) => {
        e.preventDefault();
        if (sending) return;
        setError("");
        setSending(true);
        try {
            const {data} = await api.post("/auth/forgot-password",{email:email.trim().toLowerCase()});
            if (!data.success) throw new Error(data.message);
            setSent(true);
        } catch (err) {
            setError(axios.isAxiosError(err) ? err.response?.data?.message || "Unable to send email. Please try again." : "Unable to send email. Please try again.");
        } finally {setSending(false);}
    };

    if (sent) return (
        <div className="space-y-4 text-center">
            <CheckCircle2 className="mx-auto text-green-600" size={38}/>
            <h2 className="text-xl font-semibold">Check your email</h2>
            <p className="text-sm text-neutral-600">If an account exists for <strong className="break-all">{email}</strong>, a password reset link will be sent. Check your inbox and spam folder.</p>
            <p className="text-xs text-neutral-500">The link expires after 15 minutes.</p>
            <button type="button" onClick={() => setSent(false)} className="h-11 w-full rounded-lg border border-neutral-200 text-sm font-medium">Try another email</button>
            {onBack && <button type="button" onClick={onBack} className="text-sm font-medium underline">Back to login</button>}
        </div>
    );

    return (
        <form onSubmit={submit} className="space-y-4">
            <div className="mb-6">
    <h2 className="text-xl font-semibold tracking-tight">
        Reset your password
    </h2>

    <p className="mt-2 text-sm text-neutral-500">
        Enter your email address and we'll send you
        a link to reset your password.
    </p>
</div>
            <label htmlFor="reset-email" className="block text-sm font-medium">Email address</label>
            <div className="flex h-12 items-center gap-3 rounded-lg border border-neutral-200 px-3">
                <Mail size={18} className="text-neutral-500"/>
                <input id="reset-email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} className="min-w-0 flex-1 bg-transparent text-sm outline-none" placeholder="you@email.com"/>
            </div>
            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
            <button type="submit" disabled={sending || !email.trim()} className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#18181b] text-sm font-medium text-white disabled:opacity-50">{sending ? <><Loader2 size={16} className="animate-spin"/> Sending...</> : "Send reset link"}</button>
            {onBack && <button type="button" onClick={onBack} className="w-full text-center text-sm font-medium underline">Back to login</button>}
        </form>
    );
}
