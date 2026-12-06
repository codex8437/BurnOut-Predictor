const express = require("express");
const router = express.Router();

const { chatWithEmployeeAI } = require("../controllers/employeeAIController");
const { verifyEmployee } = require("../middleware/authMiddleware");

router.post("/chat", verifyEmployee, chatWithEmployeeAI);

module.exports = router;