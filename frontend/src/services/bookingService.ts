
import api from "./api";

import type {
    BookingResponse,
    BookingStatsResponse,
    BookingActionResponse
} from "@/types/booking";

export const bookingService = {

    getBookings: async (): Promise<BookingResponse> => {

        const response = await api.get("/bookings");

        return response.data;
    },

    getStats: async (): Promise<BookingStatsResponse> => {

        const response = await api.get("/bookings/stats");

        return response.data;
    },

    getBookingDetails: async (
        id: number
    ): Promise<BookingActionResponse> => {

        const response = await api.get(`/bookings/${id}`);

        return response.data;
    },

    acceptBooking: async (
        id: number
    ): Promise<BookingActionResponse> => {

        const response = await api.patch(
            `/bookings/${id}/accept`
        );

        return response.data;
    },

    declineBooking: async (
        id: number,
        reason: string = ""
    ): Promise<BookingActionResponse> => {

        const response = await api.patch(
            `/bookings/${id}/decline`,
            { reason }
        );

        return response.data;
    },

    cancelBooking: async (
        id: number,
        reason: string = ""
    ): Promise<BookingActionResponse> => {

        const response = await api.patch(
            `/bookings/${id}/cancel`,
            { reason }
        );

        return response.data;
    }

};
