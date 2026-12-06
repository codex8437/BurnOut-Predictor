const RecentCheckins = ({
  checkIns = [],
  onEmployeeClick,
}) => {
  const today = new Date().toDateString();

  const recentCheckins = [...checkIns]
    .filter(
      (item) => new Date(item.date).toDateString() === today
    )
    .reverse();

  return (
    <div className="min-w-0 rounded-2xl bg-white/10 p-5 h-[400px] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="space-y-3">
        {recentCheckins.length > 0 ? (
          recentCheckins.map((employee, index) => (
            <div
              key={`${employee.employeeId}-${employee.date}-${index}`}
              onClick={() => onEmployeeClick?.(employee)}
              className="h-auto flex items-center justify-between gap-3 rounded-xl bg-white/5 p-3 cursor-pointer hover:bg-white/10 transition"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-white truncate">
                  {employee.employeeName}
                </p>

                <p className="text-xs text-gray-400">
                  Score: {employee.score}/100
                </p>
              </div>

              <div className="text-right shrink-0">
                <p className="text-xs text-gray-400">
                  {new Date(employee.date).toLocaleString()}
                </p>

                <p
                  className={`text-xs mt-1 ${
                    employee.riskLevel === "High"
                      ? "text-red-400"
                      : employee.riskLevel === "Medium"
                      ? "text-yellow-400"
                      : "text-green-400"
                  }`}
                >
                  {employee.riskLevel} Risk
                </p>
              </div>
            </div>
          ))
        ) : (
          <p className="text-sm text-gray-400 text-center py-6">
            No employee check-ins submitted today.
          </p>
        )}
      </div>
    </div>
  );
};

export default RecentCheckins;