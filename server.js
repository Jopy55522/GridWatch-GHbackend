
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
const allowedOrigins = [
    "http://localhost:5500",
    "http://127.0.0.1:5500",
    "https://jopy55522.github.io"
];

app.use(cors({
    origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
            return;
        }

        callback(null, false);
    }
}));
app.use(express.json());

// API router status and endpoint discovery
app.get("/api", (req, res) => {
    res.json({
        message: "GridWatch GH API",
        routes: {
            health: "/",
            database: "/api/test-db",
            authentication: "/api/auth",
            profile: "/api/profile",
            reports: "/api/reports",
            tips: "/api/tips",
            admin: "/api/admin"
        }
    });
});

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
