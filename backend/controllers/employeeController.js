const jwt = require("jsonwebtoken");
const Employee = require("../models/Employee");
const bcrypt = require("bcryptjs");

const registerEmployee = async (req, res) => {
  try {

    const {
      name,
      email,
      password,
      department,
      designation,
      phone,
    } = req.body;

    if (!name || !email || !password || !department || !designation || !phone) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    const existingEmployee = await Employee.findOne({
      email: email.trim().toLowerCase(),
    });

    if (existingEmployee) {
      return res.status(409).json({
        message: "Employee with this email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const employee = await Employee.create({
      name,
      email: email.trim().toLowerCase(),
      password: hashedPassword,
      department,
      designation,
      phone,
      companyId: req.hr.companyId,
    });

    res.status(201).json({
      message: "Employee registered successfully",
      employee: {
        id: employee._id,
        name: employee.name,
        email: employee.email,
        department: employee.department,
        designation: employee.designation,
        phone: employee.phone,
        companyId: employee.companyId,
      },
    });
  } catch (error) {
    console.error("Registration Error:", error);

    res.status(500).json({
      message: "Server error during registration",
    });
  }
};

const loginEmployee = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const employee = await Employee.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!employee) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      employee.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      {
        id: employee._id,
        role: "employee",
        companyId: employee.companyId,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      employee: {
        id: employee._id,
        name: employee.name,
        email: employee.email,
        department: employee.department,
        designation: employee.designation,
        phone: employee.phone,
        companyId: employee.companyId,
      },
    });
  } catch (error) {
    console.error("Login Error:", error);

    res.status(500).json({
      message: "Server error during login",
    });
  }
};

const getAllEmployees = async (req, res) => {
  try {
    const employees = await Employee.find({
      companyId: req.hr.companyId,
    })
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "Employees fetched successfully",
      employees,
    });
  } catch (error) {
    console.error("Fetch Employees Error:", error);

    res.status(500).json({
      message: "Server error while fetching employees",
    });
  }
};

module.exports = {
  registerEmployee,
  loginEmployee,
  getAllEmployees,
};