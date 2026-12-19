import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

// Enable SSL for cloud database

const useSSL = process.env.DB_SSL === "true";

// Create database connection pool

const db = mysql.createPool({

    host: process.env.DB_HOST,

    port: Number(process.env.DB_PORT || 3306),

    user: process.env.DB_USER,

    password: process.env.DB_PASSWORD,

    database: process.env.DB_NAME,

    // Cloud database security

    ...(useSSL && {
        ssl: {
            minVersion: "TLSv1.2",
            rejectUnauthorized: true,
            verifyIdentity: true
        }
    }),

    waitForConnections: true,

    connectionLimit: 10,

    queueLimit: 0,

    connectTimeout: 30000

});

// Test database connection

export const connectDB = async () => {

    try {

        await db.query("SELECT 1");

        console.log("Database Connected Successfully!");

        console.log(`Database: ${process.env.DB_NAME}`);

        console.log(
            `Connection Mode: ${
                useSSL ? "Cloud Database (SSL)" : "Local MySQL"
            }`
        );

    } catch (error) {

        console.error(
            "Database Connection Failed:",
            error.message
        );

        throw error;

    }

};

export default db;