import api from "@/services/api";

import type {
    AvailabilityData,
    AvailabilityResponse,
    SaveAvailabilityResponse,
    UnavailableDate,
    UnavailableDateInput
} from "@/types/availability";

export const availabilityService = {

    getAvailability: async () => {

        const response =
            await api.get<AvailabilityResponse>("/availability");

        return response.data;
    },

    saveAvailability: async (data: AvailabilityData) => {

        const response =
            await api.put<SaveAvailabilityResponse>(
                "/availability",
                data
            );

        return response.data;
    },

    getUnavailableDates: async () => {

        const response = await api.get<{
            success: boolean;
            data: UnavailableDate[];
        }>("/availability/unavailable-dates");

        return response.data;
    },

    addUnavailableDates: async (data: UnavailableDateInput) => {

        const response = await api.post<{
            success: boolean;
            message: string;
            data: UnavailableDate;
        }>("/availability/unavailable-dates", data);

        return response.data;
    },

    deleteUnavailableDates: async (id: number) => {

        const response = await api.delete<{
            success: boolean;
            message: string;
        }>(`/availability/unavailable-dates/${id}`);

        return response.data;
    }
};