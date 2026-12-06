import { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import API_URL from "../../backend/config/api";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";

const Reports = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const riskAnalysisRef = useRef(null);

  const [employees, setEmployees] = useState([]);
  const [checkIns, setCheckIns] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [search, setSearch] = useState("");

  const getEmployeeId = (employeeId) =>
    typeof employeeId === "object"
      ? employeeId?._id || employeeId?.id
      : employeeId;

  useEffect(() => {
    const fetchReportData = async () => {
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
          throw new Error("Unable to fetch report data.");
        }

        const employeeData = await employeeResponse.json();
        const checkInData = await checkInResponse.json();

        const formattedEmployees = employeeData.employees.map((employee) => ({
          ...employee,
          id: employee._id,
        }));

        setEmployees(formattedEmployees);
        setCheckIns(checkInData.checkIns);

        if (formattedEmployees.length > 0) {
          setSelectedEmployee(formattedEmployees[0]);
        }
      } catch (error) {
        console.error("Error loading employee reports:", error);
      }
    };

    fetchReportData();
  }, []);

  useEffect(() => {
    if (employees.length === 0) return;

    const employeeId = location.state?.employeeId;
    const departmentName = location.state?.departmentName;

    if (employeeId) {
      const targetEmployee = employees.find(
        (employee) => String(employee.id) === String(employeeId)
      );

      if (targetEmployee) {
        setSelectedEmployee(targetEmployee);
      }
    } else if (departmentName) {
      const departmentEmployees = employees.filter(
        (employee) =>
          employee.department?.toLowerCase() ===
          departmentName.toLowerCase()
      );

      if (departmentEmployees.length > 0) {
        setSearch(departmentName);
        setSelectedEmployee(departmentEmployees[0]);
      }
    }
  }, [employees, location.state]);

  useEffect(() => {
    if (!selectedEmployee || !location.state?.scrollToRiskAnalysis) {
      return;
    }

    const timer = setTimeout(() => {
      riskAnalysisRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });

      navigate(location.pathname, {
        replace: true,
        state: null,
      });
    }, 700);

    return () => clearTimeout(timer);
  }, [
    selectedEmployee,
    location.state?.scrollToRiskAnalysis,
    navigate,
    location.pathname,
  ]);

  // Latest check-in for each employee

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

  // Summary metrics

  const totalEmployees = employees.length;

  const atRiskEmployees = latestCheckIns.filter(
    (checkIn) => checkIn.riskLevel === "High"
  ).length;

  const averageRiskScore =
    latestCheckIns.length > 0
      ? Math.round(
          latestCheckIns.reduce(
            (total, checkIn) => total + Number(checkIn.score || 0),
            0
          ) / latestCheckIns.length
        )
      : 0;

  const engagementRate =
    latestCheckIns.length > 0
      ? Math.round(
          latestCheckIns.reduce(
            (total, checkIn) =>
              total + Number(checkIn.formData?.engagement || 0) * 10,
            0
          ) / latestCheckIns.length
        )
      : 0;

  const employeeCheckIns = selectedEmployee
    ? checkIns
        .filter(
          (checkIn) =>
            String(getEmployeeId(checkIn.employeeId)) ===
            String(selectedEmployee.id)
        )
        .sort((a, b) => new Date(a.date) - new Date(b.date))
    : [];

  const currentReport =
    employeeCheckIns.length > 0
      ? employeeCheckIns[employeeCheckIns.length - 1]
      : null;

  const filteredEmployees = employees.filter((employee) => {
    const searchText = search.toLowerCase();

    return (
      employee.name?.toLowerCase().includes(searchText) ||
      employee.email?.toLowerCase().includes(searchText) ||
      employee.department?.toLowerCase().includes(searchText)
    );
  });

  const riskColor = (level) => {
    if (level === "High") return "text-red-400";
    if (level === "Medium") return "text-yellow-400";
    if (level === "Low") return "text-green-400";

    return "text-gray-400";
  };

  const riskBackground = (level) => {
    if (level === "High") return "bg-red-500/10 border-red-500/20";
    if (level === "Medium") return "bg-yellow-500/10 border-yellow-500/20";
    if (level === "Low") return "bg-green-500/10 border-green-500/20";

    return "bg-white/5 border-white/10";
  };

  const getRiskFactors = (report) => {
    if (!report?.individualRisks) return [];

    if (Array.isArray(report.individualRisks)) {
      return report.individualRisks.map((factor) => ({
        name: factor.name || factor.factor || factor.label || "Unknown",
        value: Number(factor.value ?? factor.risk ?? factor.score ?? 0),
      }));
    }

    return Object.entries(report.individualRisks).map(
      ([name, value]) => ({
        name,
        value: Number(
          typeof value === "object"
            ? value.value ?? value.risk ?? value.score ?? 0
            : value
        ),
      })
    );
  };

  const getRecommendations = (report) => {
    if (!report) return [];

    const factors = getRiskFactors(report);
    const recommendations = [];

    const topFactors = [...factors]
      .sort((a, b) => b.value - a.value)
      .slice(0, 3);

    topFactors.forEach((factor) => {
      const name = factor.name.toLowerCase();

      if (name.includes("stress")) {
        recommendations.push(
          "Review work pressure and provide appropriate support to manage stress."
        );
      } else if (name.includes("workload")) {
        recommendations.push(
          "Review task distribution and consider balancing the employee's workload."
        );
      } else if (name.includes("overtime")) {
        recommendations.push(
          "Monitor overtime hours and encourage reasonable working schedules."
        );
      } else if (name.includes("energy")) {
        recommendations.push(
          "Discuss workload, breaks and recovery time with the employee."
        );
      } else if (name.includes("delay")) {
        recommendations.push(
          "Identify obstacles affecting task completion and provide assistance."
        );
      } else if (name.includes("meeting")) {
        recommendations.push(
          "Review meeting schedules and protect time for focused work."
        );
      } else if (name.includes("engagement")) {
        recommendations.push(
          "Discuss job satisfaction and opportunities for better engagement."
        );
      } else if (name.includes("focus")) {
        recommendations.push(
          "Reduce unnecessary interruptions and support focused working time."
        );
      } else if (name.includes("pressure")) {
        recommendations.push(
          "Review deadlines and expectations to make work pressure manageable."
        );
      }
    });

    return recommendations;
  };

  const chartData = employeeCheckIns.map((checkIn) => ({
    date: new Date(checkIn.date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    }),
    score: Number(checkIn.score),
  }));

  const factorData = getRiskFactors(currentReport);
  const topFactors = currentReport?.topFactors || [];

  return (
    <div className="min-h-screen bg-[#0b1120] p-4 md:p-6">

      <div className="mb-7">
        <h1 className="text-2xl font-bold text-white">
          Employee Reports
        </h1>

        <p className="text-gray-400 text-sm mt-2">
          Detailed employee burnout analysis and risk history.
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

      {/* Employee Directory */}

      <div className="bg-white/10 rounded-2xl p-5 mb-6">

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">

          <div>
            <h2 className="text-lg font-semibold text-white">
              Employee Directory
            </h2>

            <p className="text-xs text-gray-400 mt-1">
              Select an employee to view their detailed report.
            </p>
          </div>

          <input
            type="text"
            placeholder="Search employees..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-[#0b1120] border border-white/10 rounded-lg px-4 py-2 text-sm text-white outline-none focus:border-cyan-400"
          />

        </div>

        <div className="overflow-x-auto">

          <table className="w-full min-w-[650px] text-left">

            <thead>
              <tr className="text-xs text-gray-400 border-b border-white/10">
                <th className="p-3">Name</th>
                <th className="p-3">Email</th>
                <th className="p-3">Department</th>
                <th className="p-3">Designation</th>
                <th className="p-3">Current Risk</th>
              </tr>
            </thead>

            <tbody>
              {filteredEmployees.map((employee) => {
                const latest = checkIns
                  .filter(
                    (checkIn) =>
                      String(getEmployeeId(checkIn.employeeId)) ===
                      String(employee.id)
                  )
                  .sort(
                    (a, b) =>
                      new Date(b.date) - new Date(a.date)
                  )[0];

                const isSelected =
                  selectedEmployee?.id === employee.id;

                return (
                  <tr
                    key={employee.id}
                    onClick={() => setSelectedEmployee(employee)}
                    className={`border-b border-white/5 cursor-pointer transition ${
                      isSelected
                        ? "bg-cyan-500/10"
                        : "hover:bg-white/5"
                    }`}
                  >

                    <td className="p-3 text-white font-medium">
                      {employee.name}
                    </td>

                    <td className="p-3 text-gray-300 text-sm">
                      {employee.email}
                    </td>

                    <td className="p-3 text-gray-300 text-sm">
                      {employee.department}
                    </td>

                    <td className="p-3 text-gray-300 text-sm">
                      {employee.designation}
                    </td>

                    <td className="p-3">
                      {latest ? (
                        <span className={riskColor(latest.riskLevel)}>
                          {latest.score}/100
                        </span>
                      ) : (
                        <span className="text-gray-500">
                          No check-in
                        </span>
                      )}
                    </td>

                  </tr>
                );
              })}
            </tbody>

          </table>

          {filteredEmployees.length === 0 && (
            <p className="text-center text-gray-400 py-8">
              No employees found.
            </p>
          )}

        </div>
      </div>

      {/* Individual Employee Report */}

      {selectedEmployee && (
        <div className="space-y-6">

          {/* Introduction */}

          <div ref={riskAnalysisRef} className="bg-white/10 rounded-2xl p-6">

            <h2 className="text-xl font-semibold text-white mb-5">
              Employee Overview
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">

              <div>
                <p className="text-xs text-gray-400">
                  Employee Name
                </p>

                <p className="text-white font-medium mt-2">
                  {selectedEmployee.name}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-400">
                  Email Address
                </p>

                <p className="text-white font-medium mt-2 break-all">
                  {selectedEmployee.email}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-400">
                  Department
                </p>

                <p className="text-white font-medium mt-2">
                  {selectedEmployee.department}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-400">
                  Designation
                </p>

                <p className="text-white font-medium mt-2">
                  {selectedEmployee.designation}
                </p>
              </div>

            </div>
          </div>

          {currentReport ? (
            <>

              {/* Current Risk Score */}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

                <div className="bg-white/10 rounded-2xl p-5">
                  <p className="text-sm text-gray-400">
                    Current Risk Score
                  </p>

                  <h2 className="text-3xl font-bold text-white mt-3">
                    {currentReport.score}/100
                  </h2>
                </div>

                <div className={`rounded-2xl border p-5 ${riskBackground(currentReport.riskLevel)}`}>
                  <p className="text-sm text-gray-400">
                    Current Risk Level
                  </p>

                  <h2 className={`text-3xl font-bold mt-3 ${riskColor(currentReport.riskLevel)}`}>
                    {currentReport.riskLevel}
                  </h2>
                </div>

                <div className="bg-white/10 rounded-2xl p-5">
                  <p className="text-sm text-gray-400">
                    Total Check-ins
                  </p>

                  <h2 className="text-3xl font-bold text-white mt-3">
                    {employeeCheckIns.length}
                  </h2>
                </div>

              </div>

              {/* Risk Score History */}

              <div className="bg-white/10 rounded-2xl p-5">

                <h2 className="text-lg font-semibold text-white">
                  Risk Score History
                </h2>

                <p className="text-xs text-gray-400 mt-1 mb-5">
                  Changes in employee burnout risk over time.
                </p>

                <div className="w-full h-[300px]">

                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>

                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#334155"
                      />

                      <XAxis
                        dataKey="date"
                        stroke="#9ca3af"
                      />

                      <YAxis
                        domain={[0, 100]}
                        stroke="#9ca3af"
                      />

                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#111827",
                          border: "1px solid #334155",
                          borderRadius: "10px",
                          color: "#fff",
                        }}
                      />

                      <Line
                        type="monotone"
                        dataKey="score"
                        name="Risk Score"
                        stroke="#22d3ee"
                        strokeWidth={3}
                        dot={{ r: 5, fill: "#22d3ee" }}
                        activeDot={{ r: 7 }}
                      />

                    </LineChart>
                  </ResponsiveContainer>

                </div>
              </div>

              {/* Risk Factor Analysis */}

              <div className="bg-white/10 rounded-2xl p-5">

                <h2 className="text-lg font-semibold text-white">
                  Current Risk Factor Analysis
                </h2>

                <p className="text-xs text-gray-400 mt-1 mb-5">
                  Individual risk contribution indicators from the latest check-in.
                </p>

                {factorData.length > 0 ? (

                  <div className="w-full h-[350px]">

                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={factorData}
                        layout="vertical"
                        margin={{ left: 20, right: 20 }}
                      >

                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="#334155"
                        />

                        <XAxis
                          type="number"
                          domain={[0, 100]}
                          stroke="#9ca3af"
                        />

                        <YAxis
                          type="category"
                          dataKey="name"
                          width={110}
                          stroke="#9ca3af"
                        />

                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#111827",
                            border: "1px solid #334155",
                            borderRadius: "10px",
                            color: "#fff",
                          }}
                        />

                        <Bar
                          dataKey="value"
                          name="Risk Percentage"
                          fill="#22d3ee"
                          radius={[0, 5, 5, 0]}
                        />

                      </BarChart>
                    </ResponsiveContainer>

                  </div>

                ) : (
                  <p className="text-gray-400 text-center py-10">
                    Risk factor details are not available.
                  </p>
                )}

              </div>

              {/* Reasons for Current Risk */}

              <div className="bg-white/10 rounded-2xl p-5">

                <h2 className="text-lg font-semibold text-white mb-4">
                  Reasons for Current Risk Score
                </h2>

                {Array.isArray(topFactors) && topFactors.length > 0 ? (

                  <div className="space-y-3">

                    {topFactors.map((factor, index) => (
                      <div
                        key={index}
                        className="bg-white/5 rounded-xl p-4"
                      >

                        <p className="text-white font-medium">
                          {index + 1}. {typeof factor === "string"
                            ? factor
                            : factor.name || factor.factor || factor.label || "Risk Factor"}
                        </p>

                        {typeof factor === "object" && (
                          <p className="text-sm text-gray-400 mt-1">
                            Risk: {factor.value ?? factor.risk ?? factor.score ?? "Not available"}
                          </p>
                        )}

                      </div>
                    ))}

                  </div>

                ) : (
                  <p className="text-gray-400">
                    No contributing factor details available.
                  </p>
                )}

                <h3 className="text-white font-semibold mt-6 mb-3">
                  Suggested Actions
                </h3>

                <div className="space-y-3">

                  {getRecommendations(currentReport).length > 0 ? (
                    getRecommendations(currentReport).map(
                      (recommendation, index) => (
                        <div
                          key={index}
                          className="flex gap-3 bg-white/5 p-3 rounded-lg"
                        >
                          <span className="text-cyan-400">✓</span>

                          <p className="text-sm text-gray-300">
                            {recommendation}
                          </p>
                        </div>
                      )
                    )
                  ) : (
                    <p className="text-sm text-gray-400">
                      No specific recommendations available.
                    </p>
                  )}

                </div>

              </div>

              {/* Complete Check-in History */}

              <div className="bg-white/10 rounded-2xl p-5 overflow-x-auto">

                <h2 className="text-lg font-semibold text-white mb-5">
                  Complete Check-in History
                </h2>

                <table className="w-full min-w-[550px] text-left">

                  <thead>
                    <tr className="text-xs text-gray-400 border-b border-white/10">
                      <th className="p-3">Date</th>
                      <th className="p-3">Risk Score</th>
                      <th className="p-3">Risk Level</th>
                      <th className="p-3">Stress</th>
                      <th className="p-3">Workload</th>
                    </tr>
                  </thead>

                  <tbody>

                    {[...employeeCheckIns].reverse().map(
                      (checkIn, index) => (
                        <tr
                          key={`${checkIn.employeeId}-${checkIn.date}-${index}`}
                          className="border-b border-white/5"
                        >

                          <td className="p-3 text-gray-300 text-sm">
                            {new Date(checkIn.date).toLocaleString()}
                          </td>

                          <td className="p-3 text-white font-medium">
                            {checkIn.score}/100
                          </td>

                          <td className={`p-3 font-medium ${riskColor(checkIn.riskLevel)}`}>
                            {checkIn.riskLevel}
                          </td>

                          <td className="p-3 text-gray-300">
                            {checkIn.formData?.stress ?? "-"}
                          </td>

                          <td className="p-3 text-gray-300">
                            {checkIn.formData?.workload ?? "-"}
                          </td>

                        </tr>
                      )
                    )}

                  </tbody>

                </table>

              </div>

            </>
          ) : (
            <div className="bg-white/10 rounded-2xl p-10 text-center">
              <h2 className="text-xl font-semibold text-white">
                No Check-in History
              </h2>

              <p className="text-gray-400 mt-2">
                This employee has not submitted any daily check-ins yet.
              </p>
            </div>
          )}

        </div>
      )}

      {employees.length === 0 && (
        <div className="text-center text-gray-400 py-10">
          No registered employees available.
        </div>
      )}

    </div>
  );
};

export default Reports;