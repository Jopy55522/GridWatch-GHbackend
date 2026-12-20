
const express = require("express");
const router = express.Router();

const tipsController = require(
    "../controllers/tipsController"
);

const {
    authenticateToken
} = require("../middleware/authMiddleware");

router.get(
    "/",
    authenticateToken,
    tipsController.getTips
);

router.get(
    "/bookmarks",
    authenticateToken,
    tipsController.getBookmarks
);

router.post(
    "/:id/bookmark",
    authenticateToken,
    tipsController.bookmarkTip
);

router.delete(
    "/:id/bookmark",
    authenticateToken,
    tipsController.removeBookmark
);

module.exports = router;
