
const pool = require("../config/db");

// Get user profile
exports.getProfile = async (req, res) => {

    try {

        const result = await pool.query(
            `SELECT id, name, email, city, neighborhood,
                    backup_setup, role, created_at
             FROM users
             WHERE id = $1`,
            [req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json(result.rows[0]);

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            message: "Failed to retrieve profile"
        });
    }
};


// Update user profile
exports.updateProfile = async (req, res) => {

    try {

        const {
            name,
            city,
            neighborhood,
            backup_setup
        } = req.body;

        if (
            typeof name !== "string" ||
            !name.trim() ||
            name.length > 100 ||
            typeof city !== "string" ||
            city.length > 100 ||
            typeof neighborhood !== "string" ||
            neighborhood.length > 100
        ) {
            return res.status(400).json({
                message: "Please enter valid profile details"
            });
        }

        const allowedSetups = [
            "None",
            "Generator",
            "Solar",
            "Inverter",
            "Power Bank",
            "Other"
        ];

        if (!allowedSetups.includes(backup_setup)) {
            return res.status(400).json({
                message: "Invalid backup power setup"
            });
        }

        const result = await pool.query(
            `UPDATE users
             SET name = $1,
                 city = $2,
                 neighborhood = $3,
                 backup_setup = $4
             WHERE id = $5
             RETURNING id, name, email, city,
                       neighborhood, backup_setup, role`,
            [
                name.trim(),
                city.trim(),
                neighborhood.trim(),
                backup_setup,
                req.user.id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json({
            message: "Profile updated successfully",
            user: result.rows[0]
        });

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            message: "Failed to update profile"
        });
    }
};


// Delete the authenticated user's account and cascade-owned records
exports.deleteProfile = async (req, res) => {

    try {

        const result = await pool.query(
            `DELETE FROM users
             WHERE id = $1
             RETURNING id`,
            [req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json({
            message: "Account deleted successfully"
        });

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            message: "Failed to delete account"
        });
    }
};
