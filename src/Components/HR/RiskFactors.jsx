import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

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

const RiskFactors = ({ checkIns = [] }) => {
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

  return (
    <div className="min-w-0 rounded-2xl bg-white/10 p-5">
      <h2 className="text-lg font-semibold text-white mb-4">
        Stress & Workload Overview
      </h2>

      <div className="w-full h-[190px]">
        {checkIns.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={factorData}
              layout="vertical"
              margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
            >
              <XAxis
                type="number"
                domain={[0, 100]}
                stroke="#9ca3af"
              />

              <YAxis
                type="category"
                dataKey="name"
                width={100}
                tick={{ fill: "#d1d5db", fontSize: 11 }}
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
    </div>
  );
};

export default RiskFactors;