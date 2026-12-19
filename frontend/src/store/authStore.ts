import { create } from "zustand";
import { User } from "@/types/auth";
import { authService } from "@/services/authService";

interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;

    setUser: (user: User | null) => void;
    checkAuth: () => Promise<void>;
    logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    isAuthenticated: false,
    isLoading: true,

    setUser: (user) => {
        set({
            user,
            isAuthenticated: Boolean(user),
            isLoading: false
        });
    },

    checkAuth: async () => {
        set({ isLoading: true });

        try {
            const response = await authService.getMe();

            set({
                user: response.user,
                isAuthenticated: true
            });

        } catch {
            set({
                user: null,
                isAuthenticated: false
            });

        } finally {
            set({ isLoading: false });
        }
    },

    logout: async () => {
        await authService.logout();

        set({
            user: null,
            isAuthenticated: false,
            isLoading: false
        });
    }
}));