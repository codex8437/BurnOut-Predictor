import { useState, useEffect } from "react";
import {
  PieChart,
  Pie,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from "recharts";
import {
  ExpandOutlined,
  CloseOutlined,
  FullscreenOutlined,
  FullscreenExitOutlined,
} from "@ant-design/icons";

const COLORS = [
  "#22d3ee",
  "#a78bfa",
  "#f59e0b",
  "#f87171",
  "#4ade80",
  "#60a5fa",
];

export default function DepartmentRisk({
  checkIns = [],
  employees = [],
  onDepartmentClick,
  sidebarOpen = false,
  onCloseSidebar,
}) {
  const [expanded, setExpanded] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    if (sidebarOpen) {
      setExpanded(false);
      setFullscreen(false);
    }
  }, [sidebarOpen]);

  const getEmployeeId = (employeeId) =>
    typeof employeeId === "object"
      ? employeeId?._id || employeeId?.id
      : employeeId;

  const latestCheckIns = Object.values(
    checkIns.reduce((result, checkIn) => {
      const id = getEmployeeId(checkIn.employeeId);

      if (
        !result[id] ||
        new Date(checkIn.date) > new Date(result[id].date)
      ) {
        result[id] = checkIn;
      }

      return result;
    }, {})
  );

  const departmentScores = employees
    .map((employee) => {
      const employeeCheckIn = latestCheckIns.find(
        (checkIn) =>
          String(getEmployeeId(checkIn.employeeId)) ===
          String(employee.id)
      );

      return employeeCheckIn && employee.department
        ? {
            name: employee.department,
            score: Number(employeeCheckIn.score),
          }
        : null;
    })
    .filter(Boolean);

  const departmentRiskData = Object.values(
    departmentScores.reduce((result, employee) => {
      if (!result[employee.name]) {
        result[employee.name] = {
          name: employee.name,
          total: 0,
          count: 0,
        };
      }

      result[employee.name].total += employee.score;
      result[employee.name].count += 1;

      return result;
    }, {})
  ).map((department) => ({
    name: department.name,
    value: Math.round(department.total / department.count),
  }));

  const renderPie = (height, large = false) => (
    <div style={{ width: "100%", height }}>
      {departmentRiskData.length > 0 ? (
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={departmentRiskData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy={large ? "45%" : "38%"}
              outerRadius={large ? "65%" : 75}
              label={({ cx, cy, midAngle, innerRadius, outerRadius, value }) => {
                const RADIAN = Math.PI / 180;
                const radius =
                  innerRadius + (outerRadius - innerRadius) * 0.55;

                const x = cx + radius * Math.cos(-midAngle * RADIAN);
                const y = cy + radius * Math.sin(-midAngle * RADIAN);

                return (
                  <text
                    x={x}
                    y={y}
                    fill="#ffffff"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={large ? 16 : 12}
                    fontWeight="700"
                    stroke="#111827"
                    strokeWidth="0.5"
                    paintOrder="stroke"
                  >
                    {value}
                  </text>
                );
              }}
              labelLine={false}
            >
              {departmentRiskData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                  className="cursor-pointer"
                  onClick={() => onDepartmentClick?.(entry.name)}
                />
              ))}
            </Pie>

            <Tooltip />
            <Legend
              verticalAlign="bottom"
              align="center"
              iconSize={large ? 12 : 8}
              wrapperStyle={{
                fontSize: large ? "14px" : "9px",
                width: "100%",
                lineHeight: large ? "24px" : "18px",
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      ) : (
        <div className="h-full flex items-center justify-center text-sm text-gray-400 text-center">
          No department check-in data available yet.
        </div>
      )}
    </div>
  );

  return (
    <>
      <div className="lg:col-span-1 min-w-0 min-h-[350px] rounded-2xl bg-white/10 p-5 overflow-hidden">
        <div className="flex justify-end mb-1">
          {!sidebarOpen && (
            <button
              onClick={() => setExpanded(true)}
              className="text-gray-400 hover:text-cyan-400 text-lg"
              title="Expand chart"
            >
              <ExpandOutlined />
            </button>
          )}
        </div>

        {sidebarOpen ? (
          <div className="min-h-[290px] flex items-center justify-center">
            <button
              onClick={onCloseSidebar}
              className="px-4 py-3 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-medium transition"
            >
              Close Sidebar to See Content
            </button>
          </div>
        ) : (
          renderPie(290)
        )}
      </div>

      {expanded && !sidebarOpen && (
        <div
          className={`fixed inset-0 z-[1000] bg-black/80 flex items-center justify-center ${
            fullscreen ? "p-0" : "p-4"
          }`}
        >
          <div
            className={`relative bg-[#111c30] border border-white/10 shadow-2xl ${
              fullscreen
                ? "fixed inset-0 w-screen h-screen rounded-none p-4"
                : "w-full max-w-6xl h-[60vh] rounded-2xl p-5"
            }`}
          >
            <div className="flex items-center justify-end gap-4 mb-3">
              <button
                onClick={() => setFullscreen(!fullscreen)}
                className="text-gray-400 hover:text-cyan-400 text-xl"
                title={fullscreen ? "Exit fullscreen" : "Fullscreen"}
              >
                {fullscreen ? (
                  <FullscreenExitOutlined />
                ) : (
                  <FullscreenOutlined />
                )}
              </button>

              <button
                onClick={() => {
                  setExpanded(false);
                  setFullscreen(false);
                }}
                className="text-gray-400 hover:text-white text-xl"
                title="Close"
              >
                <CloseOutlined />
              </button>
            </div>

            {renderPie(
              fullscreen
                ? "calc(100vh - 70px)"
                : "calc(60vh - 80px)",
              true
            )}
          </div>
        </div>
      )}
    </>
  );
}