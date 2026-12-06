import {
  PieChart,
  Pie,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from "recharts";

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
}) {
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

  return (
    <div className="lg:col-span-1 min-w-0 min-h-[350px] rounded-2xl bg-white/10 p-5 overflow-hidden">
      <div className="w-full h-[290px]">
        {departmentRiskData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={departmentRiskData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="38%"
                outerRadius={75}
                label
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
                iconSize={8}
                wrapperStyle={{
                  fontSize: "9px",
                  width: "100%",
                  lineHeight: "18px",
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
    </div>
  );
}