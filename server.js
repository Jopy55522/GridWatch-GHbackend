
const express = require("express");
const cors = require("cors");

require("dotenv").config();

const pool = require("./config/db");

// Import routes
const adminRoutes = require("./routes/adminRoutes");
const authRoutes = require("./routes/authRoutes");
const profileRoutes = require("./routes/profileRoutes");
const reportRoutes = require("./routes/reportRoutes");
const tipsRoutes = require("./routes/tipsRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Home endpoint
app.get("/", (req, res) => {
    res.json({
        message: "Welcome to GridWatch GH API"
    });
});

// Test database connection
app.get("/api/test-db", async (req, res) => {

    try {

        const result = await pool.query("SELECT NOW()");

        res.json({
            message: "Database connected successfully",
            time: result.rows[0].now
        });

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            message: "Database connection failed"
        });
    }
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/tips", tipsRoutes);
app.use("/api/admin", adminRoutes);

// Start server
const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
    console.log(
        `GridWatch GH server running on port ${PORT}`
    );
});

server.on("error", (error) => {
    console.error("Server startup error:", error.message);
    process.exit(1);
});
