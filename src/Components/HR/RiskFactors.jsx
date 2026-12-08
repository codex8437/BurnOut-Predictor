import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  ExpandOutlined,
  CloseOutlined,
  FullscreenOutlined,
  FullscreenExitOutlined,
} from "@ant-design/icons";

const factorNames = [
  { key: "stress", name: "Stress" },
  { key: "workload", name: "Workload" },
  { key: "workPressure", name: "Work Pressure" },
  { key: "overtime", name: "Overtime" },
  { key: "meetingHours", name: "Meeting Load" },
  { key: "energy", name: "Low Energy" },
  { key: "taskDelay", name: "Task Delay" },
  { key: "engagement", name: "Low Engagement" },
  { key: "focusLevel", name: "Low Focus" },
];

const RiskFactors = ({
  checkIns = [],
  sidebarOpen = false,
  onCloseSidebar,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    if (sidebarOpen) {
      setExpanded(false);
      setFullscreen(false);
    }
  }, [sidebarOpen]);

  const factorData = factorNames.map((factor) => {
    const validCheckIns = checkIns.filter(
      (employee) =>
        typeof employee.individualRisks?.[factor.key] === "number"
    );

    const total = validCheckIns.reduce(
      (sum, employee) =>
        sum + employee.individualRisks[factor.key],
      0
    );

    return {
      name: factor.name,
      value: validCheckIns.length
        ? Math.round(total / validCheckIns.length)
        : 0,
    };
  });

  const renderChart = (height, large = false) => (
    <div style={{ width: "100%", height }}>
      {checkIns.length > 0 ? (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={factorData}
            layout="vertical"
            margin={{
              top: 5,
              right: large ? 20 : 5,
              left: 0,
              bottom: 5,
            }}
          >
            <XAxis
              type="number"
              domain={[0, 100]}
              stroke="#9ca3af"
            />

            <YAxis
              type="category"
              dataKey="name"
              width={large ? 120 : 75}
              tickMargin={2}
              tick={{
                fill: "#d1d5db",
                fontSize: large ? 15 : 10,
              }}
            />

            <Tooltip />

            <Bar
              dataKey="value"
              fill="#22d3ee"
              radius={[0, 6, 6, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <div className="h-full flex items-center justify-center text-sm text-gray-400">
          No employee data available.
        </div>
      )}
    </div>
  );

  return (
    <>
      <div className="min-w-0 rounded-2xl bg-white/10 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">
            Stress & Workload Overview
          </h2>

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
          <div className="min-h-[190px] flex items-center justify-center">
            <button
              onClick={onCloseSidebar}
              className="px-4 py-3 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-medium transition"
            >
              Close Sidebar to See Content
            </button>
          </div>
        ) : (
          renderChart(190)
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
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold text-white">
                Stress & Workload Overview
              </h2>

              <div className="flex items-center gap-4">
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
            </div>

            {renderChart(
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
};

export default RiskFactors;