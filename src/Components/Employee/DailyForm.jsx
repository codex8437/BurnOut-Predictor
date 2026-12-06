import { useState } from "react";
import { predictBurnout } from "../../Utils/RiskEngine";
import API_URL from "../../../backend/config/api";

const DailyForm = ({ dashboardData, setDashboardData }) => {
  const currentEmployee = JSON.parse(
    sessionStorage.getItem("currentEmployee") || "null"
  );

  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    stress: 5,
    workload: 5,
    overtime: 0,
    energy: 7,
    taskDelay: 0,
    meetingHours: 2,
    engagement: 7,
    focusLevel: 7,
    workPressure: 5
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: Number(value)
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!currentEmployee) {
      alert("Please login again.");
      return;
    }

    setLoading(true);

    const result = predictBurnout(formData);

    let wellbeing;

    if (result.riskLevel === "Low") {
      wellbeing = "Good";
    } else if (result.riskLevel === "Medium") {
      wellbeing = "Needs Attention";
    } else {
      wellbeing = "At Risk";
    }

    const checkIn = {
      employeeId: currentEmployee.id,
      employeeName: currentEmployee.name,
      formData,
      score: result.score,
      riskLevel: result.riskLevel,
      topFactors: result.topFactors,
      individualRisks: result.individualRisks
    };

    try {
      const token = sessionStorage.getItem("token");

      const response = await fetch(`${API_URL}/api/checkins`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(checkIn)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to submit check-in.");
      }

      // Save notification
      try {
        const notifications = JSON.parse(
          localStorage.getItem("employeeNotifications") || "[]"
        );

        notifications.push({
          id: crypto.randomUUID(),
          employeeId: currentEmployee.id,
          title: "Check-in Submitted",
          message: "Your daily check-in has been submitted successfully.",
          type: "success",
          date: new Date().toISOString(),
          read: false
        });

        localStorage.setItem(
          "employeeNotifications",
          JSON.stringify(notifications)
        );

        window.dispatchEvent(new Event("employeeNotificationAdded"));
      } catch (error) {
        console.error("Unable to save notification:", error);
      }

      setDashboardData({
        ...dashboardData,
        submitted: true,
        workHours: 8 + formData.overtime,
        streak: dashboardData.streak + 1,
        wellbeing,
        score: result.score,
        riskLevel: result.riskLevel,
        topFactors: result.topFactors,
        individualRisks: result.individualRisks
      });

    } catch (error) {
      console.error("Check-in submission error:", error);
      alert(error.message || "Unable to submit your check-in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { name: "stress", label: "Stress Level (1-10)", min: 1, max: 10 },
    { name: "workload", label: "Workload (1-10)", min: 1, max: 10 },
    { name: "overtime", label: "Overtime Hours", min: 0, max: 12 },
    { name: "energy", label: "Energy Level (1-10)", min: 1, max: 10 },
    { name: "taskDelay", label: "Task Delay (%)", min: 0, max: 100 },
    { name: "meetingHours", label: "Meeting Hours", min: 0, max: 12 },
    { name: "engagement", label: "Engagement (1-10)", min: 1, max: 10 },
    { name: "focusLevel", label: "Focus Level (1-10)", min: 1, max: 10 },
    { name: "workPressure", label: "Work Pressure (1-10)", min: 1, max: 10 }
  ];

  return (
    <div className="rounded-2xl bg-white/10 border border-white/10 p-6">
      <h2 className="text-xl font-semibold text-white">
        Daily Check-in
      </h2>

      <p className="text-sm text-gray-400 mt-1 mb-6">
        Tell us about your workday.
      </p>

      {dashboardData.submitted ? (
        <div className="text-center py-10">
          <div className="text-4xl mb-3">✓</div>

          <h3 className="text-xl font-semibold text-green-400">
            Check-in Submitted!
          </h3>

          <p className="text-gray-400 mt-2">
            Your daily burnout assessment is complete.
          </p>

          <p className="text-white mt-4">
            Your Burnout Score: {dashboardData.score}/100
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {fields.map((field) => (
              <div key={field.name}>
                <label className="block text-sm text-gray-300 mb-2">
                  {field.label}
                </label>

                <input
                  type="number"
                  name={field.name}
                  min={field.min}
                  max={field.max}
                  value={formData[field.name]}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg bg-[#0b1120] border border-white/10 px-4 py-3 text-white outline-none focus:border-cyan-400"
                />
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full rounded-lg bg-cyan-500 py-3 font-semibold text-white hover:bg-cyan-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Submitting..." : "Submit Daily Check-in"}
          </button>
        </form>
      )}
    </div>
  );
};

export default DailyForm;