"use client";

import { useState } from "react";
import { ArrowLeft, Asterisk } from "lucide-react";
import { useRouter } from "next/navigation";
import type { User } from "@/types/auth";

import {
    Dialog,
    DialogContent,
    DialogTitle,
    DialogDescription
} from "@/components/ui/dialog";

import EmailLogin from "./EmailLogin";
import PasswordForm from "./PasswordForm";
import ForgotPassword from "./ForgotPassword";
import SocialLogin from "./SocialLogin";
import PhoneLogin from "./PhoneLogin";
import OTPVerification from "./OTPVerification";

interface AuthModalProps {
    open: boolean;
    onClose: () => void;
}

type AuthStep =
    | "email"
    | "login"
    | "register"
    | "phone"
    | "forgot"
    | "otp";

export default function AuthModal({
    open,
    onClose
}: AuthModalProps) {

    const [step, setStep] = useState<AuthStep>("email");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");

    const router = useRouter();

    const handleClose = () => {
        setStep("email");
        setEmail("");
        setPhone("");
        onClose();
    };

    const handleEmailContinue = (
        enteredEmail: string,
        exists: boolean
    ) => {
        setEmail(enteredEmail);
        setStep(exists ? "login" : "register");
    };

    const handleAuthSuccess = (user: User) => {
        handleClose();

        if (user.is_profile_completed) {
            router.push("/dashboard");
        } else {
            router.push("/onboarding");
        }
    };

    const handleBack = () => {
        if (step === "forgot") {
            setStep("login");
        } else if (step === "otp") {
            setStep("phone");
        } else {
            setStep("email");
        }
    };

    const titles: Record<AuthStep, string> = {
        email: "Welcome to Creators.app",
        login: "Enter your password",
        register: "Create a password",
        phone: "Welcome to Creators.app",
        forgot: "Reset your password",
        otp: "Enter verification code"
    };

    const descriptions: Record<AuthStep, string> = {
        email: "Please sign in or sign up below.",
        login: "Welcome back! Enter your password to continue.",
        register: "You're creating a new Creators.app account.",
        phone: "Please sign in or sign up below.",
        forgot: "Recover access to your account.",
        otp: "Enter the code sent to your mobile number."
    };

    const isWelcomeStep =
        step === "email" || step === "phone";

    return (
        <Dialog
            open={open}
            onOpenChange={(value) => {
                if (!value) handleClose();
            }}
        >
            <DialogContent
                className="
                    max-h-[90dvh]
                    w-[calc(100%-32px)]
                    gap-0
                    overflow-y-auto
                    rounded-2xl
                    border
                    border-neutral-200
                    bg-white
                    p-0
                    text-neutral-900
                    shadow-xl
                    sm:max-w-[440px]
                "
            >
                <div
                    className={`relative px-7 pb-7 sm:px-9 ${
                        isWelcomeStep ? "pt-9" : "pt-16"
                    }`}
                >
                    {/* Back button */}
                    {step !== "email" && (
                        <button
                            type="button"
                            aria-label="Go back"
                            onClick={handleBack}
                            className="
                                absolute left-5 top-5
                                flex h-8 w-8
                                items-center justify-center
                                rounded-full
                                text-neutral-500
                                transition-colors
                                hover:bg-neutral-100
                                hover:text-black
                            "
                        >
                            <ArrowLeft size={18} />
                        </button>
                    )}

                    {/* Welcome heading */}
                    {isWelcomeStep && (
                        <div className="mb-8 flex flex-col items-center text-center">

                            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#F3F3F0]">
                                <Asterisk
                                    size={38}
                                    strokeWidth={2.5}
                                    className="text-[#202020]"
                                />
                            </div>

                            <DialogTitle className="text-xl font-semibold tracking-tight text-neutral-900">
                                {titles[step]}
                            </DialogTitle>

                            <DialogDescription className="mt-2 text-sm text-neutral-500">
                                {descriptions[step]}
                            </DialogDescription>
                        </div>
                    )}

                    {/* Accessible headings */}
                    {!isWelcomeStep && (
                        <>
                            <DialogTitle className="sr-only">
                                {titles[step]}
                            </DialogTitle>

                            <DialogDescription className="sr-only">
                                {descriptions[step]}
                            </DialogDescription>
                        </>
                    )}

                    {/* Email authentication */}
                    {step === "email" && (
                        <EmailLogin
                            onContinue={handleEmailContinue}
                            onUseMobile={() => setStep("phone")}
                        />
                    )}

                    {/* Email login and registration */}
                    {(step === "login" || step === "register") && (
                        <PasswordForm
                            key={step}
                            email={email}
                            isRegister={step === "register"}
                            onEditEmail={() => setStep("email")}
                            onForgotPassword={() => setStep("forgot")}
                            onSuccess={handleAuthSuccess}
                        />
                    )}

                    {/* Forgot password */}
                    {/* Forgot password */}
{step === "forgot" && (
    <ForgotPassword
        email={email}
        onBack={() => setStep("login")}
    />
)}

                    {/* Mobile login */}
                    {step === "phone" && (
                        <PhoneLogin
                            onUseEmail={() => setStep("email")}
                            onCodeSent={(phoneNumber) => {
                                setPhone(phoneNumber);
                                setStep("otp");
                            }}
                        />
                    )}

                    {/* OTP verification */}
                    {step === "otp" && (
                        <OTPVerification
                            phone={phone}
                            onSuccess={handleAuthSuccess}
                        />
                    )}
                </div>

                {/* Social login */}
                {isWelcomeStep && (
                    <div className="border-t border-neutral-100 px-7 pb-8 pt-6 sm:px-9">
                        <SocialLogin />
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}