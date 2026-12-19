import type { Metadata } from "next";
import ResetPasswordForm from "./ResetPasswordForm";
export const metadata: Metadata = {
    title: "Reset password — Creators.app",
    referrer: "no-referrer",
    robots: {index:false,follow:false}
};
export default function ResetPasswordPage() { return <ResetPasswordForm />; }
