const express = require("express");
const router = express.Router();

const {
  createCheckIn,
  getAllCheckIns,
  getEmployeeCheckIns,
} = require("../controllers/checkInController");

const {
  verifyHR,
  verifyEmployee,
} = require("../middleware/authMiddleware");

router.post("/", verifyEmployee, createCheckIn);

router.get("/", verifyHR, getAllCheckIns);

router.get("/employee", verifyEmployee, getEmployeeCheckIns);

module.exports = router;