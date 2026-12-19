import api from "./api";

import {
    LoginData,
    RegisterData,
    AuthResponse,
    CheckEmailResponse,
    User
} from "@/types/auth";

export const authService = {

    checkEmail: async (email: string) => {
        const response = await api.post<CheckEmailResponse>(
            "/auth/check-email",
            { email }
        );

        return response.data;
    },

    register: async (data: RegisterData) => {
        const response = await api.post<AuthResponse>(
            "/auth/register",
            data
        );

        return response.data;
    },

    login: async (data: LoginData) => {
        const response = await api.post<AuthResponse>(
            "/auth/login",
            data
        );

        return response.data;
    },

    getMe: async () => {
        const response = await api.get<{
            success: boolean;
            user: User;
        }>("/auth/me");

        return response.data;
    },

    logout: async () => {
        const response = await api.post("/auth/logout");

        return response.data;
    },

    forgotPassword: async (email: string) => {
    const response = await api.post(
        "/auth/forgot-password",
        { email }
    );

    return response.data;
},

resetPassword: async (token: string, password: string) => {
    const response = await api.post(
        "/auth/reset-password",
        { token, password }
    );

    return response.data;
},

sendOTP: async (phone: string) => {
    const response = await api.post("/auth/send-otp", {
        phone
    });

    return response.data;
},

verifyOTP: async (phone: string, code: string) => {
    const response = await api.post("/auth/verify-otp", {
        phone,
        code
    });

    return response.data;
},
};

