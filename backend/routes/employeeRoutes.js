const express = require("express");
const router = express.Router();

const {
  registerEmployee,
  loginEmployee,
  getAllEmployees,
} = require("../controllers/employeeController");

const { verifyHR } = require("../middleware/authMiddleware");

router.post("/register", verifyHR, registerEmployee);
router.post("/login", loginEmployee);
router.get("/", verifyHR, getAllEmployees);

module.exports = router;