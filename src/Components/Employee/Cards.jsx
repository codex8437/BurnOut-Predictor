const Cards = ({ dashboardData }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

      {/* Today's Check-in */}
      <div className="rounded-2xl bg-white/10 border border-white/10 p-5">
        <p className="text-sm text-gray-400">
          Today's Check-in
        </p>

        <div className="flex items-center justify-between mt-3">
          <h2 className="text-2xl font-semibold">
            {dashboardData.submitted ? "Completed" : "Pending"}
          </h2>

          <span className={`px-2 py-1 rounded-full text-xs ${
            dashboardData.submitted
              ? "bg-green-400/10 text-green-400"
              : "bg-yellow-400/10 text-yellow-400"
          }`}>
            {dashboardData.submitted ? "Completed" : "Pending"}
          </span>
        </div>

        <p className="text-xs text-gray-500 mt-2">
          {dashboardData.submitted
            ? "Today's check-in has been submitted"
            : "Complete your daily check-in"}
        </p>
      </div>

      {/* Work Hours */}
      <div className="rounded-2xl bg-white/10 border border-white/10 p-5">
        <p className="text-sm text-gray-400">
          Work Hours
        </p>

        <h2 className="text-2xl font-semibold mt-3">
          {dashboardData.workHours}h
        </h2>

        <p className="text-xs text-gray-500 mt-2">
          Today's working hours
        </p>
      </div>

      {/* Check-in Streak */}
      <div className="rounded-2xl bg-white/10 border border-white/10 p-5">
        <p className="text-sm text-gray-400">
          Check-in Streak
        </p>

        <h2 className="text-2xl font-semibold mt-3">
          {dashboardData.streak} Days
        </h2>

        <p className="text-xs text-gray-500 mt-2">
          Keep it going
        </p>
      </div>

      {/* Well-being Status */}
      <div className="rounded-2xl bg-white/10 border border-white/10 p-5">
        <p className="text-sm text-gray-400">
          Well-being Status
        </p>

        <div className="flex items-center gap-2 mt-3">
          <span className={`h-2.5 w-2.5 rounded-full ${
            dashboardData.wellbeing === "Good"
              ? "bg-green-400"
              : dashboardData.wellbeing === "Needs Attention"
              ? "bg-yellow-400"
              : "bg-red-400"
          }`} />

          <h2 className="text-2xl font-semibold">
            {dashboardData.wellbeing}
          </h2>
        </div>

        {dashboardData.submitted && (
          <>
            <p className="text-xs text-gray-400 mt-2">
              Risk Score: {dashboardData.score}/100
            </p>

            <a
              href="#employee-ai"
              className="inline-block text-sm text-cyan-400 hover:text-cyan-300 mt-3"
            >
              Talk to AI →
            </a>
          </>
        )}

        {!dashboardData.submitted && (
          <p className="text-xs text-gray-500 mt-2">
            Based on your latest check-in
          </p>
        )}
      </div>

    </div>
  );
};

export default Cards;