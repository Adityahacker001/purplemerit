
import type { CallType } from "@/types/booking";

export const formatBookingTime = (time: string) => {

    const [hours, minutes] = time.split(":").map(Number);

    const period = hours >= 12 ? "PM" : "AM";

    const formattedHours = hours % 12 || 12;

    return `${formattedHours}:${String(minutes).padStart(2, "0")} ${period}`;
};

export const formatBookingDate = (date: string) => {

    return new Date(`${date.slice(0, 10)}T00:00:00Z`)
        .toLocaleDateString("en-IN", {
            weekday: "short",
            day: "numeric",
            month: "short",
            timeZone: "UTC"
        });
};

export const formatBookingAmount = (
    amount: number | string,
    currency: string = "INR"
) => {

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency,
        maximumFractionDigits: 2
    }).format(Number(amount));
};

export const formatCallType = (type: CallType) => {

    switch (type) {

        case "video":
            return "Video call";

        case "audio":
            return "Audio call";

        case "live_stream":
            return "Live stream";

        default:
            return "Call";
    }
};

export const getInitials = (name: string) => {

    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(word => word.charAt(0).toUpperCase())
        .join("");
};
