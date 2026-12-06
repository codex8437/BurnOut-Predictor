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

export default function Chart({ checkIns = [] }) {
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

  if (dailyData.length === 0) {
    return (
      <div className="w-full h-[300px] flex items-center justify-center text-gray-400">
        No check-in data available yet.
      </div>
    );
  }

  return (
    <div className="w-full h-[300px]">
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
}