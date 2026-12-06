const Notification = require("../models/Notification");
const CheckIn = require("../models/CheckIns");
const Employee = require("../models/Employee");

const getHRNotifications = async (req, res) => {
  try {
    const companyId = req.hr.companyId;

    const dateKey = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

    const start = new Date(`${dateKey}T00:00:00+05:30`);
    const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);

    const employees = await Employee.find({ companyId });

    const todayCheckIns = await CheckIn.find({
      companyId,
      date: { $gte: start, $lt: end },
    }).sort({ date: -1 });

    // Generate notifications for existing High and Medium risk check-ins
    for (const checkIn of todayCheckIns) {
      if (checkIn.riskLevel === "High" || checkIn.riskLevel === "Medium") {
        await Notification.updateOne(
          { notificationKey: `checkin-${checkIn._id}` },
          {
            $setOnInsert: {
              companyId,
              employeeId: checkIn.employeeId,
              employeeName: checkIn.employeeName,
              type: checkIn.riskLevel,
              message: `${checkIn.employeeName} submitted a ${checkIn.riskLevel} Risk check-in.`,
              score: checkIn.score,
              notificationKey: `checkin-${checkIn._id}`,
            },
          },
          { upsert: true }
        );
      }
    }

    // Keep only the latest check-in for each employee
    const latestEmployeeCheckIns = new Map();

    todayCheckIns.forEach((checkIn) => {
      const id = String(checkIn.employeeId);

      if (!latestEmployeeCheckIns.has(id)) {
        latestEmployeeCheckIns.set(id, checkIn);
      }
    });

    // Generate the daily completion notification
    if (
      employees.length > 0 &&
      latestEmployeeCheckIns.size >= employees.length
    ) {
      const averageScore = Math.round(
        [...latestEmployeeCheckIns.values()].reduce(
          (total, checkIn) => total + Number(checkIn.score),
          0
        ) / employees.length
      );

      await Notification.updateOne(
        {
          notificationKey: `all-checked-in-${companyId}-${dateKey}`,
        },
        {
          $setOnInsert: {
            companyId,
            type: "AllCheckedIn",
            message: `All ${employees.length} employees have completed today's check-in. Average risk score: ${averageScore}/100.`,
            score: averageScore,
            notificationKey: `all-checked-in-${companyId}-${dateKey}`,
          },
        },
        { upsert: true }
      );
    }

    const notifications = await Notification.find({
      companyId,
    }).sort({ date: -1 });

    res.status(200).json({
      message: "Notifications fetched successfully.",
      notifications,
    });
  } catch (error) {
    console.error("Fetch Notifications Error:", error);

    res.status(500).json({
      message: "Server error while fetching notifications.",
    });
  }
};

module.exports = { getHRNotifications };