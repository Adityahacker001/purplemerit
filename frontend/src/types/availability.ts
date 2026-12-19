export type DayName =
    | "Monday"
    | "Tuesday"
    | "Wednesday"
    | "Thursday"
    | "Friday"
    | "Saturday"
    | "Sunday";

export interface TimeSlot {
    startTime: string;
    endTime: string;
}

export interface DaySchedule {
    day: DayName;
    isAvailable: boolean;
    slots: TimeSlot[];
}

export interface BookingSettings {
    timezone: string;
    break_between_calls: number;
    minimum_notice_hours: number;
    booking_window_days: number;
    is_availability_configured: boolean | number;
}

export interface AvailabilityData {
    schedule: DaySchedule[];
    settings: BookingSettings;
}

export interface AvailabilityResponse {
    success: boolean;
    data: AvailabilityData;
    message?: string;
}

export interface SaveAvailabilityResponse {
    success: boolean;
    message: string;
}

export interface UnavailableDate {
    id: number;
    startDate: string;
    endDate: string;
    reason: string | null;
}

export interface UnavailableDateInput {
    startDate: string;
    endDate: string;
    reason: string;
}