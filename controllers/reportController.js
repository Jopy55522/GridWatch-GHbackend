
const pool = require("../config/db");

// Create a new power report
exports.createReport = async (req, res) => {

    try {

        const { area, status, duration, notes } = req.body;

        if (
            typeof area !== "string" ||
            !area.trim() ||
            area.length > 150
        ) {
            return res.status(400).json({
                message: "Please enter a valid area"
            });
        }

        const allowedStatuses = [
            "Power On",
            "Outage",
            "Low Voltage"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid power status"
            });
        }

        if (
            typeof duration !== "string" ||
            duration.length > 100 ||
            typeof notes !== "string" ||
            notes.length > 2000
        ) {
            return res.status(400).json({
                message: "Invalid duration or notes"
            });
        }

        const result = await pool.query(
            `INSERT INTO reports
                (user_id, area, status, duration, notes)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *`,
            [
                req.user.id,
                area.trim(),
                status,
                duration.trim(),
                notes.trim()
            ]
        );

        res.status(201).json({
            message: "Report submitted successfully",
            report: result.rows[0]
        });

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            message: "Failed to submit report"
        });
    }
};


// Retrieve all community reports

exports.getReports = async (req, res) => {

    try {

        const result = await pool.query(
            `SELECT reports.*,
                    users.name AS reporter_name,

                    (SELECT COUNT(*)::int
                     FROM confirmations
                     WHERE report_id = reports.id)
                     AS confirmation_count,

                    EXISTS (
                        SELECT 1
                        FROM confirmations
                        WHERE report_id = reports.id
                        AND user_id = $1
                    ) AS has_confirmed

             FROM reports
             JOIN users
                ON reports.user_id = users.id
             ORDER BY reports.created_at DESC`,
            [req.user.id]
        );

        res.json(result.rows);

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            message: "Failed to retrieve reports"
        });
    }
};


// Retrieve the current user's reports
exports.getMyReports = async (req, res) => {

    try {

        const result = await pool.query(
            `SELECT *
             FROM reports
             WHERE user_id = $1
             ORDER BY created_at DESC`,
            [req.user.id]
        );

        res.json(result.rows);

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            message: "Failed to retrieve your reports"
        });
    }
};


// Delete a report owned by the authenticated user
exports.deleteMyReport = async (req, res) => {

    const reportId = Number(req.params.id);

    if (!Number.isSafeInteger(reportId) || reportId <= 0) {
        return res.status(400).json({
            message: "Invalid report ID"
        });
    }

    try {

        const result = await pool.query(
            `DELETE FROM reports
             WHERE id = $1 AND user_id = $2
             RETURNING id`,
            [reportId, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Report not found or you cannot delete it"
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


exports.confirmReport = async (req, res) => {

    const reportId = Number(req.params.id);
    const userId = req.user.id;

    if (!Number.isSafeInteger(reportId) || reportId <= 0) {
        return res.status(400).json({
            message: "Invalid report ID"
        });
    }

    let client;

    try {

        client = await pool.connect();

        await client.query("BEGIN");

        const report = await client.query(
            `SELECT * FROM reports
             WHERE id = $1 FOR UPDATE`,
            [reportId]
        );

        if (report.rows.length === 0) {

            await client.query("ROLLBACK");

            return res.status(404).json({
                message: "Report not found"
            });
        }

        if (Number(report.rows[0].user_id) === Number(userId)) {

            await client.query("ROLLBACK");

            return res.status(400).json({
                message: "You cannot confirm your own report"
            });
        }

        const confirmation = await client.query(
            `INSERT INTO confirmations (user_id, report_id)
             VALUES ($1, $2)
             ON CONFLICT (user_id, report_id)
             DO NOTHING
             RETURNING id`,
            [userId, reportId]
        );

        if (confirmation.rows.length === 0) {

            await client.query("ROLLBACK");

            return res.status(409).json({
                message: "You have already confirmed this report"
            });
        }

        const result = await client.query(
            `SELECT COUNT(*)::int AS total
             FROM confirmations
             WHERE report_id = $1`,
            [reportId]
        );

        const total = result.rows[0].total;

        if (total >= 3) {

            await client.query(
                `UPDATE reports
                 SET verified = TRUE
                 WHERE id = $1`,
                [reportId]
            );
        }

        await client.query("COMMIT");

        res.json({
            message: "Report confirmed successfully",
            confirmation_count: total,
            verified: report.rows[0].verified || total >= 3
        });

    } catch (error) {

        if (client) {
            await client.query("ROLLBACK").catch(console.error);
        }

        console.error(error.message);

        res.status(500).json({
            message: "Failed to confirm report"
        });

    } finally {

        if (client) {
            client.release();
        }
    }
};

