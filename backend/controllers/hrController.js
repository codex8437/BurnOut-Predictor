const HR = require("../models/HR");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const loginHR = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Please enter email and password.",
      });
    }

    const hr = await HR.findOne({
      email: email.toLowerCase().trim(),
    });

    if (!hr) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    if (!hr.companyId) {
      return res.status(403).json({
        message: "HR account is not assigned to a company.",
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      hr.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const token = jwt.sign(
      {
        id: hr._id,
        role: "hr",
        companyId: hr.companyId,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(200).json({
      message: "HR login successful!",
      token,
      hr: {
        id: hr._id,
        name: hr.name,
        email: hr.email,
        department: hr.department,
        designation: hr.designation,
        companyId: hr.companyId,
      },
    });
  } catch (error) {
    console.error("HR Login Error:", error);

    res.status(500).json({
      message: "Server error during HR login.",
    });
  }
};

const updateHRProfile = async (req, res) => {
  try {
    const {
      name,
      email,
      department,
      designation,
      currentPassword,
      newPassword,
    } = req.body;

    if (!name || !email || !department || !designation) {
      return res.status(400).json({
        message: "Please provide all profile details.",
      });
    }

    const hr = await HR.findOne({
      _id: req.hr.id,
      companyId: req.hr.companyId,
    });

    if (!hr) {
      return res.status(404).json({
        message: "HR account not found.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingHR = await HR.findOne({
      email: normalizedEmail,
      _id: { $ne: hr._id },
    });

    if (existingHR) {
      return res.status(409).json({
        message: "This email is already registered.",
      });
    }

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({
          message: "Please enter your current password.",
        });
      }

      const isPasswordValid = await bcrypt.compare(
        currentPassword,
        hr.password
      );

      if (!isPasswordValid) {
        return res.status(400).json({
          message: "Current password is incorrect.",
        });
      }

      if (newPassword.length < 8) {
        return res.status(400).json({
          message: "New password must contain at least 8 characters.",
        });
      }

      hr.password = await bcrypt.hash(newPassword, 10);
    }

    hr.name = name.trim();
    hr.email = normalizedEmail;
    hr.department = department.trim();
    hr.designation = designation.trim();

    await hr.save();

    res.status(200).json({
      message: "HR profile updated successfully.",
      hr: {
        id: hr._id,
        name: hr.name,
        email: hr.email,
        department: hr.department,
        designation: hr.designation,
        companyId: hr.companyId,
      },
    });
  } catch (error) {
    console.error("HR Profile Update Error:", error);

    res.status(500).json({
      message: "Server error while updating HR profile.",
    });
  }
};

module.exports = {
  loginHR,
  updateHRProfile,
};