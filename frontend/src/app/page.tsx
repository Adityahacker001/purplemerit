"use client";

import { useState } from "react";

import Navbar from "@/components/landing/Navbar";
import HeroSection from "@/components/landing/HeroSection";
import AuthModal from "@/components/auth/AuthModal";

export default function Home() {

    const [authOpen, setAuthOpen] = useState(false);

    const openAuthModal = () => {
        setAuthOpen(true);
    };

    return (
        <main className="min-h-screen bg-white">

            <Navbar onGetStarted={openAuthModal} />

            <HeroSection onGetStarted={openAuthModal} />

            <AuthModal
                open={authOpen}
                onClose={() => setAuthOpen(false)}
            />

        </main>
    );
}