const RecentCheckins = ({
  checkIns = [],
  onEmployeeClick,
  sidebarOpen = false,
  onCloseSidebar,
}) => {
  const today = new Date().toDateString();

  const recentCheckins = [...checkIns]
    .filter(
      (item) => new Date(item.date).toDateString() === today
    )
    .reverse();

  return (
    <div className="min-w-0 rounded-2xl bg-white/10 p-5 h-[400px] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <h2 className="text-lg font-semibold text-white mb-4">
        Recent Employee Check-ins
      </h2>

      {sidebarOpen ? (
        <div className="h-[300px] flex items-center justify-center">
          <button
            onClick={onCloseSidebar}
            className="px-4 py-3 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-medium transition"
          >
            Close Sidebar to See Content
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {recentCheckins.length > 0 ? (
            recentCheckins.map((employee, index) => (
              <div
                key={`${employee.employeeId}-${employee.date}-${index}`}
                onClick={() => onEmployeeClick?.(employee)}
                className="h-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-xl bg-white/5 p-3 cursor-pointer hover:bg-white/10 transition"
              >
                <div className="min-w-0 w-full sm:w-auto">
                  <p className="text-sm font-medium text-white whitespace-normal break-words">
                    {employee.employeeName}
                  </p>

                  <p className="text-xs text-gray-400">
                    Score: {employee.score}/100
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between sm:block sm:text-right gap-2 min-w-0 w-full sm:w-auto">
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
      )}
    </div>
  );
};

export default RecentCheckins;