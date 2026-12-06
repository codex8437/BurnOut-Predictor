import { useEffect, useState } from "react";
import API_URL from "../../backend/config/api";
import { useNavigate } from "react-router-dom";
import {
  AlertOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import { Button, Tag } from "antd";

const Alerts = () => {
  const [employees, setEmployees] = useState([]);
  const [checkIns, setCheckIns] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAlertData = async () => {
      try {
        const token = sessionStorage.getItem("token");

        const [employeeResponse, checkInResponse] = await Promise.all([
fetch(`${API_URL}/api/employees`, {
              headers: {
              Authorization: `Bearer ${token}`,
            },
          }),

fetch(`${API_URL}/api/checkins`, {
              headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
        ]);

        if (!employeeResponse.ok || !checkInResponse.ok) {
          throw new Error("Unable to fetch alert data.");
        }

        const employeeData = await employeeResponse.json();
        const checkInData = await checkInResponse.json();

        const formattedEmployees = employeeData.employees.map((employee) => ({
          ...employee,
          id: employee._id,
        }));

        setEmployees(formattedEmployees);
        setCheckIns(checkInData.checkIns);
      } catch (error) {
        console.error("Error loading alerts:", error);
      }
    };

    fetchAlertData();
  }, []);

  const getEmployeeId = (employeeId) =>
    typeof employeeId === "object"
      ? employeeId?._id || employeeId?.id
      : employeeId;

  const latestCheckIns = Object.values(
    checkIns.reduce((latest, checkIn) => {
      const id = getEmployeeId(checkIn.employeeId);

      if (
        !latest[id] ||
        new Date(checkIn.date) > new Date(latest[id].date)
      ) {
        latest[id] = checkIn;
      }

      return latest;
    }, {})
  );

  const alerts = latestCheckIns
    .map((checkIn) => {
      const employee = employees.find(
        (item) =>
          String(item.id) === String(getEmployeeId(checkIn.employeeId))
      );

      if (!employee) return null;

      return {
        ...checkIn,
        employeeName: employee.name,
        department: employee.department,
        designation: employee.designation,
      };
    })
    .filter(Boolean);

  const highRisk = alerts.filter((item) => item.score >= 70);

  const mediumRisk = alerts.filter(
    (item) => item.score >= 40 && item.score < 70
  );

  const lowRisk = alerts.filter((item) => item.score < 40);

  const totalEmployees = employees.length;

  const atRiskEmployees = highRisk.length;

  const averageRiskScore =
    alerts.length > 0
      ? Math.round(
          alerts.reduce(
            (total, item) => total + Number(item.score || 0),
            0
          ) / alerts.length
        )
      : 0;

  const engagementRate =
    alerts.length > 0
      ? Math.round(
          alerts.reduce(
            (total, item) =>
              total + Number(item.formData?.engagement || 0) * 10,
            0
          ) / alerts.length
        )
      : 0;

  const getRiskStyle = (score) => {
    if (score >= 70) {
      return {
        label: "High Risk",
        color: "red",
        text: "text-red-400",
        border: "border-red-500/30",
        background: "bg-red-500/10",
      };
    }

    if (score >= 40) {
      return {
        label: "Medium Risk",
        color: "orange",
        text: "text-orange-400",
        border: "border-orange-500/30",
        background: "bg-orange-500/10",
      };
    }

    return {
      label: "Low Risk",
      color: "green",
      text: "text-green-400",
      border: "border-green-500/30",
      background: "bg-green-500/10",
    };
  };

  const handleViewReport = (employeeId) => {
    navigate("/hr/reports", {
      state: {
        employeeId,
        scrollToRiskAnalysis: true,
      },
    });
  };

  const AlertCard = ({ alert }) => {
    const risk = getRiskStyle(alert.score);

    return (
      <div className={`rounded-xl border ${risk.border} ${risk.background} p-5`}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-white">
              {alert.employeeName}
            </h3>

            <p className="text-sm text-gray-400 mt-1">
              {alert.department} · {alert.designation}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className={`text-2xl font-bold ${risk.text}`}>
                {alert.score}/100
              </p>
              <Tag color={risk.color}>{risk.label}</Tag>
            </div>

            <Button
              type="primary"
              icon={<EyeOutlined />}
              onClick={() => handleViewReport(getEmployeeId(alert.employeeId))}
              className="!bg-cyan-600 hover:!bg-cyan-500"
            >
              View Report
            </Button>
          </div>
        </div>

        <div className="border-t border-white/10 mt-4 pt-4 flex flex-col sm:flex-row sm:justify-between gap-3">
          <div>
            <p className="text-xs text-gray-400 mb-2">
              Top Contributing Factors
            </p>

            <div className="flex flex-wrap gap-2">
              {alert.topFactors?.length > 0 ? (
                alert.topFactors.map((factor, index) => (
                  <span
                    key={index}
                    className="text-xs bg-white/10 text-gray-300 px-3 py-1 rounded-full"
                  >
                    {typeof factor === "string"
                      ? factor
                      : factor.name || factor.factor || "Risk Factor"}
                  </span>
                ))
              ) : (
                <span className="text-xs text-gray-500">
                  No factors available
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center text-xs text-gray-400 gap-2">
            <ClockCircleOutlined />
            {new Date(alert.date).toLocaleString()}
          </div>
        </div>
      </div>
    );
  };

  const AlertSection = ({ title, data, icon, color }) => (
    <div className="bg-white/5 rounded-2xl p-5 mb-6 border border-white/10">
      <div className="flex items-center justify-between mb-5">
        <h2 className={`text-lg font-semibold ${color} flex items-center gap-2`}>
          {icon}
          {title}
        </h2>

        <span className="bg-white/10 px-3 py-1 rounded-full text-sm text-white">
          {data.length}
        </span>
      </div>

      {data.length > 0 ? (
        <div className="space-y-4">
          {data.map((alert) => (
            <AlertCard key={alert.employeeId} alert={alert} />
          ))}
        </div>
      ) : (
        <div className="text-center py-10 text-gray-500">
          <CheckCircleOutlined className="text-3xl text-green-400 mb-3" />
          <p>No {title.toLowerCase()} currently.</p>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0b1120] p-4 sm:p-6 text-white">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-3">
          <AlertOutlined className="text-cyan-400" />
          Employee Alerts
        </h1>

        <p className="text-gray-400 mt-2">
          Monitor employee burnout risk and identify employees who may need attention.
        </p>
      </div>

      {/* HR Dashboard Summary Cards */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        <div className="bg-white/10 border border-white/10 rounded-xl p-5">
          <p className="text-gray-400 text-sm">Total Employees</p>
          <h2 className="text-3xl font-bold text-white mt-2">
            {totalEmployees}
          </h2>
        </div>

        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-5">
          <p className="text-gray-400 text-sm">At-Risk Employees</p>
          <h2 className="text-3xl font-bold text-red-400 mt-2">
            {atRiskEmployees}
          </h2>
        </div>

        <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-xl p-5">
          <p className="text-gray-400 text-sm">Average Risk Score</p>
          <h2 className="text-3xl font-bold text-cyan-400 mt-2">
            {averageRiskScore}/100
          </h2>
        </div>

        <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-5">
          <p className="text-gray-400 text-sm">Engagement Rate</p>
          <h2 className="text-3xl font-bold text-green-400 mt-2">
            {engagementRate}%
          </h2>
        </div>
      </div>

      {/* Alert Summary Cards */}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-5">
          <p className="text-gray-400 text-sm">High Risk Alerts</p>
          <h2 className="text-3xl font-bold text-red-400 mt-2">
            {highRisk.length}
          </h2>
        </div>

        <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-5">
          <p className="text-gray-400 text-sm">Medium Risk Alerts</p>
          <h2 className="text-3xl font-bold text-orange-400 mt-2">
            {mediumRisk.length}
          </h2>
        </div>

        <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-5">
          <p className="text-gray-400 text-sm">Low Risk Employees</p>
          <h2 className="text-3xl font-bold text-green-400 mt-2">
            {lowRisk.length}
          </h2>
        </div>
      </div>

      <AlertSection
        title="High Risk Alerts"
        data={highRisk}
        icon={<AlertOutlined />}
        color="text-red-400"
      />

      <AlertSection
        title="Medium Risk Alerts"
        data={mediumRisk}
        icon={<AlertOutlined />}
        color="text-orange-400"
      />

      <AlertSection
        title="Low Risk Employees"
        data={lowRisk}
        icon={<CheckCircleOutlined />}
        color="text-green-400"
      />

      {alerts.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          No employee check-ins available yet.
        </div>
      )}
    </div>
  );
};

export default Alerts;