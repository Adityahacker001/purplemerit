export interface Profile {
    id?: number;
    user_id: number;
    full_name: string;
    username: string;
    bio?: string | null;
    profile_image: string | null;
}

export interface ProfileResponse {
    success: boolean;
    message?: string;
    profile?: Profile;
}

export interface UsernameResponse {
    success: boolean;
    available: boolean;
    message?: string;
}

export interface ProfileData {
    firstName: string;
    lastName: string;
    username: string;
    profileImage?: Blob | null;
}