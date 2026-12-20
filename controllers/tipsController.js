
const pool = require("../config/db");

// Retrieve all safety tips
exports.getTips = async (req, res) => {

    try {

        const result = await pool.query(
            `SELECT tips.*,
                    EXISTS (
                        SELECT 1 FROM bookmarks
                        WHERE tip_id = tips.id
                        AND user_id = $1
                    ) AS is_bookmarked
             FROM tips
             ORDER BY is_official DESC, created_at DESC`,
            [req.user.id]
        );

        res.json(result.rows);

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            message: "Failed to retrieve safety tips"
        });
    }
};


// Bookmark a safety tip
exports.bookmarkTip = async (req, res) => {

    try {

        const tipId = Number(req.params.id);

        if (!Number.isSafeInteger(tipId) || tipId <= 0) {
            return res.status(400).json({
                message: "Invalid tip ID"
            });
        }

        const tip = await pool.query(
            "SELECT id FROM tips WHERE id = $1",
            [tipId]
        );

        if (tip.rows.length === 0) {
            return res.status(404).json({
                message: "Safety tip not found"
            });
        }

        await pool.query(
            `INSERT INTO bookmarks (user_id, tip_id)
             VALUES ($1, $2)
             ON CONFLICT (user_id, tip_id)
             DO NOTHING`,
            [req.user.id, tipId]
        );

        res.json({
            message: "Tip bookmarked successfully"
        });

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            message: "Failed to bookmark tip"
        });
    }
};


// Remove a bookmark
exports.removeBookmark = async (req, res) => {

    try {

        const tipId = Number(req.params.id);

        if (!Number.isSafeInteger(tipId) || tipId <= 0) {
            return res.status(400).json({
                message: "Invalid tip ID"
            });
        }

        await pool.query(
            `DELETE FROM bookmarks
             WHERE user_id = $1 AND tip_id = $2`,
            [req.user.id, tipId]
        );

        res.json({
            message: "Bookmark removed successfully"
        });

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            message: "Failed to remove bookmark"
        });
    }
};


// Retrieve bookmarked tips
exports.getBookmarks = async (req, res) => {

    try {

        const result = await pool.query(
            `SELECT tips.*, TRUE AS is_bookmarked
             FROM bookmarks
             JOIN tips ON bookmarks.tip_id = tips.id
             WHERE bookmarks.user_id = $1
             ORDER BY bookmarks.created_at DESC`,
            [req.user.id]
        );

        res.json(result.rows);

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            message: "Failed to retrieve bookmarks"
        });
    }
};
