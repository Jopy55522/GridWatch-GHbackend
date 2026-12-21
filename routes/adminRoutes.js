
const express = require("express");
const router = express.Router();

const adminController = require(
    "../controllers/adminController"
);

const {
    authenticateToken,
    isAdmin
} = require("../middleware/authMiddleware");

// Protect all administrative routes
router.use(authenticateToken, isAdmin);

// Platform statistics
router.get(
    "/stats",
    adminController.getStats
);

// User management
router.get(
    "/users",
    adminController.getUsers
);

// Report management
router.get(
    "/reports",
    adminController.getReports
);

router.put(
    "/reports/:id/verify",
    adminController.verifyReport
);

router.delete(
    "/reports/:id",
    adminController.deleteReport
);

// Safety tip management
router.post(
    "/tips",
    adminController.createTip
);

router.put(
    "/tips/:id",
    adminController.updateTip
);

router.delete(
    "/tips/:id",
    adminController.deleteTip
);

module.exports = router;
