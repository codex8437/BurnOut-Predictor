const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema({
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Company",
    required: true,
  },
  employeeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Employee",
  },
  employeeName: {
    type: String,
  },
  type: {
    type: String,
    enum: ["High", "Medium", "AllCheckedIn"],
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  score: {
    type: Number,
  },
  date: {
    type: Date,
    default: Date.now,
  },
  read: {
    type: Boolean,
    default: false,
  },
  notificationKey: {
    type: String,
    required: true,
    unique: true,
  },
});

const Notification = mongoose.model("Notification", notificationSchema);

module.exports = Notification;