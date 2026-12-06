import { useEffect, useState } from "react";
import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import API_URL from "../../../backend/config/api";

const LineChart = () => {
  const currentEmployee = JSON.parse(
    sessionStorage.getItem("currentEmployee") || "null"
  );

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCheckIns = async () => {
      try {
        const token = sessionStorage.getItem("token");

        const response = await fetch(
          `${API_URL}/api/checkins/employee`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Unable to fetch check-ins.");
        }

        const result = await response.json();

        const employeeCheckIns = result.checkIns
          .filter(
            (item) =>
              String(item.employeeId) === String(currentEmployee?.id)
          )
          .sort((a, b) => new Date(a.date) - new Date(b.date));

        const chartData = employeeCheckIns.slice(-7).map((item) => ({
          day: new Date(item.date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
          }),
          score: Number(item.score),
        }));

        setData(chartData);
      } catch (error) {
        console.error("Error loading chart data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (currentEmployee?.id) {
      fetchCheckIns();
    } else {
      setLoading(false);
    }
  }, [currentEmployee?.id]);

  const firstScore = data[0]?.score;
  const lastScore = data[data.length - 1]?.score;

  let trend = "Not enough data";

  if (data.length >= 2) {
    if (lastScore < firstScore) {
      trend = "Improving";
    } else if (lastScore > firstScore) {
      trend = "Increasing";
    } else {
      trend = "Stable";
    }
  }

  return (
    <div className="rounded-2xl bg-white/10 border border-white/10 p-5 md:p-6">
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-white">
          Well-being Trend
        </h2>

        <p className="text-sm text-gray-400 mt-1">
          Your recent burnout risk score history
        </p>
      </div>

      <div className="w-full h-[280px] min-w-0">
        {loading ? (
          <div className="h-full flex items-center justify-center text-gray-400 text-sm">
            Loading chart...
          </div>
        ) : data.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <RechartsLineChart
              data={data}
              margin={{
                top: 10,
                right: 10,
                left: -20,
                bottom: 5,
              }}
            >
              <CartesianGrid
                stroke="rgba(255,255,255,0.08)"
                vertical={false}
              />

              <XAxis
                dataKey="day"
                tick={{ fill: "#9ca3af", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                domain={[0, 100]}
                tick={{ fill: "#9ca3af", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip
                contentStyle={{
                  backgroundColor: "#111827",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "8px",
                  color: "#fff",
                }}
              />

              <Line
                type="monotone"
                dataKey="score"
                name="Risk Score"
                stroke="#22d3ee"
                strokeWidth={3}
                dot={{ r: 4, fill: "#22d3ee" }}
                activeDot={{ r: 6 }}
              />
            </RechartsLineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center text-gray-400 text-sm">
            No check-in history available yet.
          </div>
        )}
      </div>

      <div className="flex justify-between items-center mt-4 pt-4 border-t border-white/10">
        <div>
          <p className="text-xs text-gray-500">
            Current trend
          </p>

          <p className="text-sm text-cyan-400 font-medium">
            {trend}
          </p>
        </div>

        <div className="text-right">
          <p className="text-xs text-gray-500">
            Latest risk score
          </p>

          <p className="text-sm text-gray-300">
            {data.length > 0 ? `${lastScore} / 100` : "N/A"}
          </p>
        </div>
      </div>
    </div>
  );
};

export default LineChart;