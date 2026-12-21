
const pool = require("../config/db");

// Retrieve platform statistics
exports.getStats = async (req, res) => {

    try {

        const result = await pool.query(`
            SELECT
                (SELECT COUNT(*)::int FROM users)
                    AS total_users,

                (SELECT COUNT(*)::int FROM reports)
                    AS total_reports,

                (SELECT COUNT(*)::int FROM reports
                 WHERE verified = TRUE)
                    AS verified_reports,

                (SELECT COUNT(*)::int FROM reports
                 WHERE verified = FALSE)
                    AS unverified_reports,

                (SELECT COUNT(*)::int FROM tips)
                    AS total_tips,

                (SELECT COUNT(*)::int FROM confirmations)
                    AS total_confirmations,

                (SELECT COUNT(DISTINCT LOWER(TRIM(area)))::int
                 FROM reports
                 WHERE status = 'Outage'
                 AND created_at >= NOW() - INTERVAL '24 hours')
                    AS active_outage_areas
        `);

        res.json(result.rows[0]);

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            message: "Failed to retrieve statistics"
        });
    }
};


// Retrieve registered users
exports.getUsers = async (req, res) => {

    try {

        const result = await pool.query(`
            SELECT id, name, email, city,
                   neighborhood, role, created_at
            FROM users
            ORDER BY created_at DESC
        `);

        res.json(result.rows);

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            message: "Failed to retrieve users"
        });
    }
};


// Retrieve all reports
exports.getReports = async (req, res) => {

    try {

        const result = await pool.query(`
            SELECT reports.*,
                   users.name AS reporter_name,

                   (SELECT COUNT(*)::int
                    FROM confirmations
                    WHERE report_id = reports.id)
                    AS confirmation_count

            FROM reports
            JOIN users ON reports.user_id = users.id
            ORDER BY reports.created_at DESC
        `);

        res.json(result.rows);

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            message: "Failed to retrieve reports"
        });
    }
};


// Manually verify a report
exports.verifyReport = async (req, res) => {

    try {

        const reportId = Number(req.params.id);

        if (!Number.isSafeInteger(reportId) || reportId <= 0) {
            return res.status(400).json({
                message: "Invalid report ID"
            });
        }

        const result = await pool.query(
            `UPDATE reports
             SET verified = TRUE
             WHERE id = $1
             RETURNING *`,
            [reportId]
        );

        if (result.rows.length === 0) {

            return res.status(404).json({
                message: "Report not found"
            });
        }

        res.json({
            message: "Report verified successfully",
            report: result.rows[0]
        });

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            message: "Failed to verify report"
        });
    }
};


// Delete an inappropriate report
exports.deleteReport = async (req, res) => {

    try {

        const reportId = Number(req.params.id);

        if (!Number.isSafeInteger(reportId) || reportId <= 0) {
            return res.status(400).json({
                message: "Invalid report ID"
            });
        }

        const result = await pool.query(
            `DELETE FROM reports
             WHERE id = $1
             RETURNING id`,
            [reportId]
        );

        if (result.rows.length === 0) {

            return res.status(404).json({
                message: "Report not found"
            });
        }

        res.json({
            message: "Report deleted successfully"
        });

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            message: "Failed to delete report"
        });
    }
};


// Publish a safety tip
exports.createTip = async (req, res) => {

    try {

        const {
            title,
            content,
            category,
            is_official = false
        } = req.body;

        const allowedCategories = [
            "Power Outages",
            "Electrical Safety",
            "Backup Power",
            "Energy Saving"
        ];

        if (
            typeof title !== "string" ||
            !title.trim() ||
            title.length > 200 ||
            typeof content !== "string" ||
            !content.trim() ||
            content.length > 5000 ||
            !allowedCategories.includes(category) ||
            typeof is_official !== "boolean"
        ) {

            return res.status(400).json({
                message: "Please provide valid tip details"
            });
        }

        const result = await pool.query(
            `INSERT INTO tips
                (title, content, category, is_official)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [
                title.trim(),
                content.trim(),
                category,
                is_official
            ]
        );

        res.status(201).json({
            message: "Safety tip published successfully",
            tip: result.rows[0]
        });

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            message: "Failed to publish safety tip"
        });
    }
};


// Update an existing safety tip
exports.updateTip = async (req, res) => {

    try {

        const tipId = Number(req.params.id);
        const {
            title,
            content,
            category,
            is_official
        } = req.body;

        const allowedCategories = [
            "Power Outages",
            "Electrical Safety",
            "Backup Power",
            "Energy Saving"
        ];

        if (
            !Number.isSafeInteger(tipId) ||
            tipId <= 0 ||
            typeof title !== "string" ||
            !title.trim() ||
            title.length > 200 ||
            typeof content !== "string" ||
            !content.trim() ||
            content.length > 5000 ||
            !allowedCategories.includes(category) ||
            typeof is_official !== "boolean"
        ) {
            return res.status(400).json({
                message: "Please provide valid tip details"
            });
        }

        const result = await pool.query(
            `UPDATE tips
             SET title = $1,
                 content = $2,
                 category = $3,
                 is_official = $4
             WHERE id = $5
             RETURNING *`,
            [
                title.trim(),
                content.trim(),
                category,
                is_official,
                tipId
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Safety tip not found"
            });
        }

        res.json({
            message: "Safety tip updated successfully",
            tip: result.rows[0]
        });

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            message: "Failed to update safety tip"
        });
    }
};


// Delete a safety tip
exports.deleteTip = async (req, res) => {

    try {

        const tipId = Number(req.params.id);

        if (!Number.isSafeInteger(tipId) || tipId <= 0) {
            return res.status(400).json({
                message: "Invalid tip ID"
            });
        }

        const result = await pool.query(
            `DELETE FROM tips
             WHERE id = $1
             RETURNING id`,
            [tipId]
        );

        if (result.rows.length === 0) {

            return res.status(404).json({
                message: "Safety tip not found"
            });
        }

        res.json({
            message: "Safety tip deleted successfully"
        });

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            message: "Failed to delete safety tip"
        });
    }
};
