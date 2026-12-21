
const jwt = require("jsonwebtoken");
const getJwtSecret = require("../config/jwt");

// Verify user's authentication token
const authenticateToken = (req, res, next) => {

    const authHeader = req.headers["authorization"];

    const token = authHeader &&
        authHeader.startsWith("Bearer ")
        ? authHeader.split(" ")[1]
        : null;

    if (!token) {
        return res.status(401).json({
            message: "Access denied. Please log in."
        });
    }

    try {

        const decoded = jwt.verify(
            token,
            getJwtSecret(),
            { algorithms: ["HS256"] }
        );

        req.user = decoded;

        next();

    } catch (error) {

        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
};


// Check whether user is an administrator
const isAdmin = (req, res, next) => {

    if (!req.user || req.user.role !== "admin") {

        return res.status(403).json({
            message: "Admin access required"
        });
    }

    next();
};


module.exports = {
    authenticateToken,
    isAdmin
};
