import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

const colors = {
  "High Risk": "#ef4444",
  "Medium Risk": "#f59e0b",
  "Low Risk": "#22c55e",
};

const RiskDistribution = ({
  checkIns = [],
  sidebarOpen = false,
  onCloseSidebar,
}) => {
  const riskDistribution = [
    {
      name: "High Risk",
      value: checkIns.filter((employee) => employee.riskLevel === "High").length,
      color: colors["High Risk"],
    },
    {
      name: "Medium Risk",
      value: checkIns.filter((employee) => employee.riskLevel === "Medium").length,
      color: colors["Medium Risk"],
    },
    {
      name: "Low Risk",
      value: checkIns.filter((employee) => employee.riskLevel === "Low").length,
      color: colors["Low Risk"],
    },
  ];

  return (
    <div className="min-w-0 rounded-2xl bg-white/10 p-5">
      <h2 className="text-lg font-semibold text-white mb-4">
        Risk Distribution
      </h2>

      {sidebarOpen ? (
        <div className="min-h-[150px] flex items-center justify-center">
          <button
            onClick={onCloseSidebar}
            className="px-4 py-3 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-medium transition"
          >
            Close Sidebar to See Content
          </button>
        </div>
      ) : (
        <div className="flex items-center w-full h-[150px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={riskDistribution}
              layout="vertical"
              margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
            >
              <XAxis type="number" allowDecimals={false} stroke="#9ca3af" />

              <YAxis
                type="category"
                dataKey="name"
                width={80}
                tick={({ x, y, payload }) => {
                  const item = riskDistribution.find(
                    (item) => item.name === payload.value
                  );

                  return (
                    <text
                      x={x}
                      y={y}
                      textAnchor="end"
                      dominantBaseline="middle"
                      fill={item?.color}
                      fontSize={12}
                    >
                      {payload.value}
                    </text>
                  );
                }}
              />

              <Tooltip />

              <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                {riskDistribution.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default RiskDistribution;