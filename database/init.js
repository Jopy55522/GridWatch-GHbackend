const fs = require("fs");
const path = require("path");
const pool = require("../config/db");

async function initializeDatabase() {
    try {
        const sql = fs.readFileSync(
            path.join(__dirname, "schema.sql"),
            "utf8"
        );

        await pool.query(sql);

        console.log("All database tables created successfully!");

    } catch (error) {
        console.error("Database setup failed:", error.message);
        process.exitCode = 1;

    } finally {
        await pool.end();
    }
}

initializeDatabase();