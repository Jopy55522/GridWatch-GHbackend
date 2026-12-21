
const express = require("express");
const router = express.Router();

const reportController = require(
    "../controllers/reportController"
);

const {
    authenticateToken
} = require("../middleware/authMiddleware");

router.post(
    "/",
    authenticateToken,
    reportController.createReport
);

router.get(
    "/",
    authenticateToken,
    reportController.getReports
);

router.get(
    "/my-reports",
    authenticateToken,
    reportController.getMyReports
);

router.delete(
    "/:id",
    authenticateToken,
    reportController.deleteMyReport
);

router.post(
    "/:id/confirm",
    authenticateToken,
    reportController.confirmReport
);

module.exports = router;
