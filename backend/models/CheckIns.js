const mongoose = require("mongoose");

const checkInSchema = new mongoose.Schema({
  employeeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Employee",
    required: true,
  },

  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Company",
    required: true,
  },

  employeeName: {
    type: String,
    required: true,
  },

  date: {
    type: Date,
    default: Date.now,
  },

  formData: {
    stress: Number,
    workload: Number,
    overtime: Number,
    energy: Number,
    taskDelay: Number,
    meetingHours: Number,
    engagement: Number,
    focusLevel: Number,
    workPressure: Number,
  },

  score: {
    type: Number,
    required: true,
  },

  riskLevel: {
    type: String,
    enum: ["Low", "Medium", "High"],
    required: true,
  },

  topFactors: {
    type: mongoose.Schema.Types.Mixed,
  },

  individualRisks: {
    type: mongoose.Schema.Types.Mixed,
  },
});

const CheckIn = mongoose.model("CheckIn", checkInSchema);

module.exports = CheckIn;