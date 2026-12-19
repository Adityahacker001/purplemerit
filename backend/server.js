import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import helmet from "helmet";

import { connectDB } from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import availabilityRoutes from "./routes/availabilityRoutes.js";
import unavailableDatesRoutes from "./routes/unavailableDatesRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";

dotenv.config();

const app = express();

const PORT = process.env.PORT || 5000;

// Middleware

app.use(helmet());

app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true
}));

app.use(express.json());

app.use(express.urlencoded({
    extended: true
}));

app.use(cookieParser());

app.use("/api", (req, res, next) => {
    res.setHeader("Cache-Control", "private, no-store");
    next();
});

// Test route

app.get("/", (req, res) => {

    res.json({
        success: true,
        message: "Purple Merit Backend is Running"
    });

});
// Unavailable dates routes

app.use(
    "/api/availability/unavailable-dates",
    unavailableDatesRoutes
);

// Booking routes
app.use("/api/bookings", bookingRoutes);
// API routes

app.use("/api/auth", authRoutes);

app.use("/api/profile", profileRoutes);

app.use("/api/availability", availabilityRoutes);

// Health check

app.get("/api/health", (req, res) => {

    res.status(200).json({
        success: true,
        message: "Server is healthy"
    });

});

// Start server

const startServer = async () => {

    try {

        await connectDB();

        app.listen(PORT, () => {

            console.log(
                `Server running on http://localhost:${PORT}`
            );

        });

    } catch (error) {

        console.error(
            "Server startup failed:",
            error.message
        );

        process.exit(1);

    }
};

startServer();