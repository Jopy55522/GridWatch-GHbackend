const crypto = require("crypto");

function getJwtSecret() {

    if (process.env.JWT_SECRET &&
        process.env.JWT_SECRET.trim()) {
        return process.env.JWT_SECRET.trim();
    }

    if (process.env.DATABASE_URL &&
        process.env.DATABASE_URL.trim()) {
        return crypto
            .createHash("sha256")
            .update(process.env.DATABASE_URL)
            .digest("hex");
    }

    return "gridwatch-development-only-secret";
}

module.exports = getJwtSecret;
