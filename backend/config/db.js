import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const db = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

export const connectDB = async () => {
    try {
        await db.query("SELECT 1");

        console.log("MySQL Database Connected Successfully!");
        console.log(`Database: ${process.env.DB_NAME}`);

    } catch (error) {
        console.error("Database Connection Failed:", error.message);
        throw error;
    }
};

export default db;