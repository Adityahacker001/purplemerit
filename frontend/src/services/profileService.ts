import api from "./api";

import type {
    ProfileData,
    ProfileResponse,
    UsernameResponse
} from "@/types/profile";

export const profileService = {

    checkUsername: async (username: string) => {

        const response = await api.get<UsernameResponse>(
            "/profile/check-username",
            {
                params: { username }
            }
        );

        return response.data;
    },

    completeProfile: async (data: ProfileData) => {

        const formData = new FormData();

        formData.append("firstName", data.firstName);
        formData.append("lastName", data.lastName);
        formData.append("username", data.username);

        if (data.profileImage) {
            formData.append(
                "profileImage",
                data.profileImage,
                "profile.jpg"
            );
        }

        const response = await api.post<ProfileResponse>(
            "/profile/complete",
            formData,
            {
                headers: {
                    "Content-Type": undefined
                }
            }
        );

        return response.data;
    },

    getProfile: async () => {

        const response = await api.get<ProfileResponse>(
            "/profile/me"
        );

        return response.data;
    }

};