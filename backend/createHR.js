require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("./config/db");
const HR = require("./models/HR");

const createHR = async () => {
  try {
    if (
      !process.env.HR_NAME ||
      !process.env.HR_EMAIL ||
      !process.env.HR_PASSWORD ||
      !process.env.HR_DEPARTMENT ||
      !process.env.HR_DESIGNATION
    ) {
      throw new Error("Please provide all HR details in the .env file.");
    }

    await connectDB();

    const existingHR = await HR.findOne({
      email: process.env.HR_EMAIL,
    });

    if (existingHR) {
      console.log("An HR account with this email already exists.");
      return;
    }

    const hashedPassword = await bcrypt.hash(
      process.env.HR_PASSWORD,
      10
    );

    await HR.create({
      name: process.env.HR_NAME,
      email: process.env.HR_EMAIL,
      password: hashedPassword,
      department: process.env.HR_DEPARTMENT,
      designation: process.env.HR_DESIGNATION,
    });

    console.log("HR account created successfully!");
  } catch (error) {
    console.error("Error creating HR account:", error.message);
  } finally {
    await mongoose.connection.close();
  }
};

createHR();