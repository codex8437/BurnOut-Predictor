const {
  getLatestEmployeeCheckIns,
  getHighRiskEmployees,
  analyzeEmployee
} = require("../controllers/hrAIController");
const { getHRNotifications } = require("../controllers/notificationController");
const express = require("express");
const router = express.Router();

const {
  loginHR,
  updateHRProfile,
} = require("../controllers/hrController");

const { verifyHR } = require("../middleware/authMiddleware");

router.post("/login", loginHR);
router.put("/profile", verifyHR, updateHRProfile);
router.get("/notifications", verifyHR, getHRNotifications);
router.get("/ai/latest-checkins", verifyHR, getLatestEmployeeCheckIns);
router.get("/ai/high-risk-employees", verifyHR, getHighRiskEmployees);
router.post("/ai/analyze-employee", verifyHR, analyzeEmployee);
module.exports = router;