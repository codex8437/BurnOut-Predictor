const CheckIn = require("../models/CheckIns");
const Employee = require("../models/Employee");
const Notification = require("../models/Notification");

const getTodayRange = () => {
  const dateKey = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  const start = new Date(`${dateKey}T00:00:00+05:30`);
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);

  return { dateKey, start, end };
};

const createCheckIn = async (req, res) => {
  try {
    const {
      formData,
      score,
      riskLevel,
      topFactors,
      individualRisks,
    } = req.body;

    if (!formData || score === undefined || !riskLevel) {
      return res.status(400).json({
        message: "Required check-in details are missing.",
      });
    }

    const employee = await Employee.findOne({
      _id: req.employee.id,
      companyId: req.employee.companyId,
    });

    if (!employee || !employee.companyId) {
      return res.status(403).json({
        message: "Employee account is not assigned to a company.",
      });
    }

    const checkIn = await CheckIn.create({
      employeeId: employee._id,
      companyId: employee.companyId,
      employeeName: employee.name,
      formData,
      score,
      riskLevel,
      topFactors,
      individualRisks,
    });

    try {
      const { dateKey, start, end } = getTodayRange();

      // Create High or Medium risk notification
      if (riskLevel === "High" || riskLevel === "Medium") {
        await Notification.updateOne(
          {
            notificationKey: `checkin-${checkIn._id}`,
          },
          {
            $setOnInsert: {
              companyId: employee.companyId,
              employeeId: employee._id,
              employeeName: employee.name,
              type: riskLevel,
              message: `${employee.name} submitted a ${riskLevel} Risk check-in.`,
              score,
              notificationKey: `checkin-${checkIn._id}`,
            },
          },
          { upsert: true }
        );
      }

      // Check whether all company employees have checked in today
      const totalEmployees = await Employee.countDocuments({
        companyId: employee.companyId,
      });

      const todayCheckIns = await CheckIn.find({
        companyId: employee.companyId,
        date: { $gte: start, $lt: end },
      }).sort({ date: -1 });

      // Keep only the latest check-in for each employee
      const latestEmployeeCheckIns = new Map();

      todayCheckIns.forEach((item) => {
        const id = String(item.employeeId);

        if (!latestEmployeeCheckIns.has(id)) {
          latestEmployeeCheckIns.set(id, item);
        }
      });

      if (
        totalEmployees > 0 &&
        latestEmployeeCheckIns.size >= totalEmployees
      ) {
        const averageScore = Math.round(
          [...latestEmployeeCheckIns.values()].reduce(
            (total, item) => total + Number(item.score),
            0
          ) / totalEmployees
        );

        await Notification.updateOne(
          {
            notificationKey: `all-checked-in-${employee.companyId}-${dateKey}`,
          },
          {
            $setOnInsert: {
              companyId: employee.companyId,
              type: "AllCheckedIn",
              message: `All ${totalEmployees} employees have completed today's check-in. Average risk score: ${averageScore}/100.`,
              score: averageScore,
              notificationKey: `all-checked-in-${employee.companyId}-${dateKey}`,
            },
          },
          { upsert: true }
        );
      }
    } catch (notificationError) {
      console.error("Notification Error:", notificationError);
    }

    res.status(201).json({
      message: "Daily check-in submitted successfully.",
      checkIn,
    });
  } catch (error) {
    console.error("Check-in Error:", error);

    res.status(500).json({
      message: "Server error while submitting check-in.",
    });
  }
};

// Get check-ins belonging to the logged-in HR's company
const getAllCheckIns = async (req, res) => {
  try {
    const checkIns = await CheckIn.find({
      companyId: req.hr.companyId,
    }).sort({ date: -1 });

    res.status(200).json({
      message: "Check-ins fetched successfully.",
      checkIns,
    });
  } catch (error) {
    console.error("Fetch Check-ins Error:", error);

    res.status(500).json({
      message: "Server error while fetching check-ins.",
    });
  }
};

// Get check-ins belonging to the logged-in employee
const getEmployeeCheckIns = async (req, res) => {
  try {
    const checkIns = await CheckIn.find({
      employeeId: req.employee.id,
      companyId: req.employee.companyId,
    }).sort({ date: -1 });

    res.status(200).json({
      message: "Employee check-ins fetched successfully.",
      checkIns,
    });
  } catch (error) {
    console.error("Fetch Employee Check-ins Error:", error);

    res.status(500).json({
      message: "Server error while fetching employee check-ins.",
    });
  }
};

module.exports = {
  createCheckIn,
  getAllCheckIns,
  getEmployeeCheckIns,
};