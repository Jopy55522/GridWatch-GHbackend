const { Pool } = require("pg");
require("dotenv").config();

const connectionString = process.env.DATABASE_URL;
const isLocalDatabase =
    connectionString &&
    (connectionString.includes("localhost") ||
        connectionString.includes("127.0.0.1"));

const pool = new Pool({
    connectionString,
    ssl: isLocalDatabase
        ? false
        : {
            rejectUnauthorized: false
        }
});

module.exports = pool;