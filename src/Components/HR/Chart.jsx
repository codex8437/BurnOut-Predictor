import { useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  ExpandOutlined,
  CloseOutlined,
  FullscreenOutlined,
  FullscreenExitOutlined,
} from "@ant-design/icons";

export default function Chart({
  checkIns = [],
  sidebarOpen = false,
  onCloseSidebar,
}) {
  const [expanded, setExpanded] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  const dailyData = Object.values(
    checkIns.reduce((days, checkIn) => {
      const date = new Date(checkIn.date);

      if (isNaN(date.getTime())) return days;

      const key = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(date);

      if (!days[key]) {
        days[key] = {
          date: key,
          totalScore: 0,
          count: 0,
        };
      }

      days[key].totalScore += Number(checkIn.score) || 0;
      days[key].count += 1;

      return days;
    }, {})
  )
    .map((day) => ({
      label: new Date(day.date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
      }),
      score: Math.round(day.totalScore / day.count),
      date: day.date,
    }))
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  const renderChart = (height) => (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={dailyData}
          margin={{
            top: 5,
            right: 20,
            left: 0,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="label" />
          <YAxis domain={[0, 100]} />
          <Tooltip />
          <Legend />

          <Line
            type="monotone"
            dataKey="score"
            name="Average Risk Score"
            stroke="#22d3ee"
            strokeWidth={2}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );

  return (
    <>
      <div className="w-full">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">
            Burnout Risk Trend
          </h2>

          {!sidebarOpen && dailyData.length > 0 && (
            <button
              onClick={() => setExpanded(true)}
              className="text-gray-400 hover:text-cyan-400 text-lg"
            >
              <ExpandOutlined />
            </button>
          )}
        </div>

        {sidebarOpen ? (
          <div className="min-h-[220px] flex items-center justify-center">
            <button
              onClick={onCloseSidebar}
              className="px-4 py-3 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-medium transition"
            >
              Close Sidebar to See Content
            </button>
          </div>
        ) : dailyData.length === 0 ? (
          <div className="w-full h-[260px] flex items-center justify-center text-gray-400">
            No check-in data available yet.
          </div>
        ) : (
          renderChart(260)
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
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-white">
                Burnout Risk Trend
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
                : "calc(60vh - 100px)"
            )}
          </div>
        </div>
      )}
    </>
  );
}