export interface User {
    id: number;
    email: string | null;
    phone: string | null;
    is_verified: boolean | number;
    is_profile_completed: boolean | number;
    created_at?: string;
}

export interface LoginData {
    email: string;
    password: string;
}

export interface RegisterData {
    email: string;
    password: string;
}

export interface AuthResponse {
    success: boolean;
    message: string;
    user: User;
}

export interface CheckEmailResponse {
    success: boolean;
    exists: boolean;
}