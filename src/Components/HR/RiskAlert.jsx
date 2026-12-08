const RiskAlerts = ({
  checkIns = [],
  onEmployeeClick,
  sidebarOpen = false,
  onCloseSidebar,
}) => {
  const riskAlerts = [...checkIns]
    .filter((employee) => employee.riskLevel === "High")
    .reverse();

  return (
    <div className="xl:col-span-1 min-w-0 min-h-[350px] rounded-2xl bg-white/10 p-5">
      <h2 className="text-lg font-semibold text-white mb-4">
        Risk Alerts
      </h2>

      {sidebarOpen ? (
        <div className="h-[280px] flex items-center justify-center">
          <button
            onClick={onCloseSidebar}
            className="px-5 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium transition"
          >
            Close Sidebar to See Content
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {riskAlerts.length > 0 ? (
            riskAlerts.map((employee, index) => (
              <div
                key={`${employee.employeeId}-${employee.date}-${index}`}
                onClick={() => onEmployeeClick?.(employee)}
                className="h-auto rounded-xl bg-white/5 p-3 cursor-pointer hover:bg-white/10 transition"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-white truncate">
                    {employee.employeeName}
                  </p>

                  <span className="text-xs font-medium text-red-400">
                    {employee.score}/100
                  </span>
                </div>

                <div className="flex items-center gap-2 mt-2">
                  <span className="h-2 w-2 rounded-full bg-red-400"></span>

                  <span className="text-xs text-gray-300">
                    High Risk
                  </span>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-gray-400 text-center py-6">
              No high-risk employees found.
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default RiskAlerts;