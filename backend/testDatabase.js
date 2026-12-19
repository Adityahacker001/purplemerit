import db, { connectDB } from "./config/db.js";

const testDatabase = async () => {

    try {

        console.log("Testing Cloud Database Connection...");

        await connectDB();

        const [tables] = await db.query("SHOW TABLES");

        console.log("\nAvailable Database Tables:");

        console.table(tables);

        console.log(`Total Tables: ${tables.length}`);

        console.log("\nCloud Database Test Successful!");

    } catch (error) {

        console.error("\nCloud Database Test Failed!");

        console.error("Error:", error.message);

        process.exitCode = 1;

    } finally {

        await db.end();

    }

};

testDatabase();