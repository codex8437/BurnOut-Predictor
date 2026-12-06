const Company = require("../models/Company");
const HR = require("../models/HR");
const bcrypt = require("bcryptjs");

const registerCompany = async (req, res) => {
  try {
    const {
      companyName,
      companyEmail,
      companyPhone,
      name,
      email,
      password,
      department,
      designation,
    } = req.body;

    if (
      !companyName ||
      !companyEmail ||
      !companyPhone ||
      !name ||
      !email ||
      !password ||
      !department ||
      !designation
    ) {
      return res.status(400).json({
        message: "Please provide all required details.",
      });
    }

    const existingCompany = await Company.findOne({
      companyEmail: companyEmail.toLowerCase().trim(),
    });

    if (existingCompany) {
      return res.status(400).json({
        message: "A company with this email already exists.",
      });
    }

    const existingHR = await HR.findOne({
      email: email.toLowerCase().trim(),
    });

    if (existingHR) {
      return res.status(400).json({
        message: "An HR account with this email already exists.",
      });
    }

    const company = await Company.create({
      companyName,
      companyEmail,
      companyPhone,
    });

    try {
      const hashedPassword = await bcrypt.hash(password, 10);

      const hr = await HR.create({
        name,
        email,
        password: hashedPassword,
        department,
        designation,
        companyId: company._id,
      });

      res.status(201).json({
        message: "Company registered successfully!",
        company: {
          id: company._id,
          companyName: company.companyName,
        },
        hr: {
          id: hr._id,
          name: hr.name,
          email: hr.email,
        },
      });
    } catch (error) {
      await Company.findByIdAndDelete(company._id);
      throw error;
    }
  } catch (error) {
    console.error("Company Registration Error:", error);

    res.status(500).json({
      message: "Server error during company registration.",
    });
  }
};

module.exports = { registerCompany };