import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Cards from "../Components/Employee/Cards";
import Chatbot from "../Components/Employee/Chatbot";
import DailyForm from "../Components/Employee/DailyForm";
import Footer from "../Components/Employee/Footer";
import LineChart from "../Components/Employee/LineChart";
import API_URL from "../../backend/config/api";

const calculateStreak = (employeeCheckIns) => {
  const dates = employeeCheckIns.map((item) => {
    const date = new Date(item.date);

    return `${date.getFullYear()}-${String(
      date.getMonth() + 1
    ).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  });

  const uniqueDates = [...new Set(dates)].sort().reverse();

  if (uniqueDates.length === 0) return 0;

  const toDayNumber = (date) => {
    const [year, month, day] = date.split("-").map(Number);
    return Date.UTC(year, month - 1, day) / 86400000;
  };

  const today = new Date();
  const todayKey = `${today.getFullYear()}-${String(
    today.getMonth() + 1
  ).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  const difference = toDayNumber(todayKey) - toDayNumber(uniqueDates[0]);

  if (difference > 1 || difference < 0) return 0;

  let streak = 1;

  for (let i = 1; i < uniqueDates.length; i++) {
    const currentDifference =
      toDayNumber(uniqueDates[i - 1]) - toDayNumber(uniqueDates[i]);

    if (currentDifference === 1) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
};

const Employee = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("currentEmployee");
    navigate("/");
  };

  const currentEmployee = JSON.parse(
    sessionStorage.getItem("currentEmployee") || "null"
  );

  const [showProfile, setShowProfile] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const [notifications, setNotifications] = useState(() => {
    const allNotifications = JSON.parse(
      localStorage.getItem("employeeNotifications") || "[]"
    );

    return allNotifications.filter(
      (item) => item.employeeId === currentEmployee?.id
    ).reverse();
  });

  const [dashboardData, setDashboardData] = useState({
    submitted: false,
    workHours: 8,
    streak: 0,
    wellbeing: "Good",
    score: null,
    riskLevel: null,
    topFactors: [],
    individualRisks: {},
  });

  useEffect(() => {
    const fetchEmployeeCheckIns = async () => {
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

        const data = await response.json();

        const employeeCheckIns = data.checkIns.filter(
          (item) =>
            String(item.employeeId) === String(currentEmployee?.id)
        );

        const todayCheckIn = employeeCheckIns
          .filter(
            (item) =>
              new Date(item.date).toDateString() ===
              new Date().toDateString()
          )
          .sort((a, b) => new Date(b.date) - new Date(a.date))[0];

        setDashboardData({
          submitted: !!todayCheckIn,
          workHours: todayCheckIn
            ? 8 + Number(todayCheckIn.formData.overtime || 0)
            : 8,
          streak: calculateStreak(employeeCheckIns),
          wellbeing: todayCheckIn
            ? todayCheckIn.score < 40
              ? "Good"
              : todayCheckIn.score < 70
              ? "Needs Attention"
              : "At Risk"
            : "Good",
          score: todayCheckIn?.score ?? null,
          riskLevel: todayCheckIn?.riskLevel ?? null,
          topFactors: todayCheckIn?.topFactors ?? [],
          individualRisks: todayCheckIn?.individualRisks ?? {},
        });
      } catch (error) {
        console.error("Error loading employee check-ins:", error);
      }
    };

    if (currentEmployee?.id) {
      fetchEmployeeCheckIns();
    }
  }, [currentEmployee?.id]);

  // Listen for newly created notifications
  useEffect(() => {
    const updateNotifications = () => {
      const allNotifications = JSON.parse(
        localStorage.getItem("employeeNotifications") || "[]"
      );

      setNotifications(
        allNotifications
          .filter((item) => item.employeeId === currentEmployee?.id)
          .reverse()
      );
    };

    window.addEventListener("employeeNotificationAdded", updateNotifications);

    return () => {
      window.removeEventListener(
        "employeeNotificationAdded",
        updateNotifications
      );
    };
  }, [currentEmployee?.id]);

  const unreadCount = notifications.filter(
    (item) => !item.read
  ).length;

  const markAsRead = (id) => {
    const allNotifications = JSON.parse(
      localStorage.getItem("employeeNotifications") || "[]"
    );

    const updatedNotifications = allNotifications.map((item) =>
      item.id === id ? { ...item, read: true } : item
    );

    localStorage.setItem(
      "employeeNotifications",
      JSON.stringify(updatedNotifications)
    );

    setNotifications((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, read: true } : item
      )
    );
  };

  const markAllAsRead = () => {
    const allNotifications = JSON.parse(
      localStorage.getItem("employeeNotifications") || "[]"
    );

    const updatedNotifications = allNotifications.map((item) =>
      item.employeeId === currentEmployee?.id
        ? { ...item, read: true }
        : item
    );

    localStorage.setItem(
      "employeeNotifications",
      JSON.stringify(updatedNotifications)
    );

    setNotifications((previous) =>
      previous.map((item) => ({ ...item, read: true }))
    );
  };

  return (
    <div className="min-h-screen bg-[#0b1120] text-white">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-5 border-b border-white/10">
        <div>
          <h1 className="text-2xl font-semibold">
            Hello, {currentEmployee?.name || "Employee"}
          </h1>

          <p className="text-sm text-gray-400 mt-1">
            Here's your well-being overview for today.
          </p>
        </div>

        <div className="flex items-center gap-4">
          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative h-10 w-10 rounded-lg bg-white/10 hover:bg-white/15 transition"
            >
              🔔

              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 h-5 min-w-5 rounded-full bg-red-500 px-1 text-xs flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 top-12 z-40 w-[320px] sm:w-[380px] rounded-xl border border-white/10 bg-[#111c30] shadow-xl">
                <div className="flex items-center justify-between p-4 border-b border-white/10">
                  <h2 className="font-semibold">Notifications</h2>

                  <button
                    onClick={markAllAsRead}
                    className="text-xs text-cyan-400 hover:text-cyan-300"
                  >
                    Mark all as read
                  </button>
                </div>

                <div className="max-h-[350px] overflow-y-auto">
                  {notifications.length > 0 ? (
                    notifications.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => markAsRead(item.id)}
                        className={`w-full text-left p-4 border-b border-white/5 hover:bg-white/5 transition ${
                          !item.read ? "bg-cyan-500/5" : ""
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <span className="text-lg">
                            {item.type === "success" ? "✓" : "●"}
                          </span>

                          <div className="flex-1">
                            <p className="text-sm font-medium">
                              {item.title}
                            </p>

                            <p className="text-xs text-gray-400 mt-1">
                              {item.message}
                            </p>

                            <p className="text-xs text-gray-500 mt-2">
                              {new Date(item.date).toLocaleString()}
                            </p>
                          </div>

                          {!item.read && (
                            <span className="h-2 w-2 rounded-full bg-cyan-400 mt-1" />
                          )}
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className="p-8 text-center">
                      <p className="text-3xl mb-2">🔔</p>
                      <p className="text-sm text-gray-400">
                        No notifications yet.
                      </p>
                    </div>
                  )}
                </div>

                <button
                  onClick={() => setShowNotifications(false)}
                  className="w-full p-3 text-sm text-gray-400 hover:text-white transition"
                >
                  Close
                </button>
              </div>
            )}
          </div>

          {/* Profile */}
          <button
            onClick={() => setShowProfile(true)}
            className="flex items-center gap-3 text-left hover:bg-white/10 p-2 rounded-xl transition"
          >
            <div className="h-10 w-10 rounded-full bg-white/10 flex items-center justify-center">
              👤
            </div>

            <div className="hidden sm:block">
              <p className="text-sm font-medium">
                {currentEmployee?.name || "Employee"}
              </p>

              <p className="text-xs text-gray-400">
                {currentEmployee?.designation || "Employee"}
              </p>
            </div>
          </button>
        </div>
      </header>

      {/* Profile Modal */}
      {showProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111c30] p-6 shadow-xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">Employee Profile</h2>

              <button
                onClick={() => setShowProfile(false)}
                className="text-gray-400 hover:text-white text-2xl"
              >
                ×
              </button>
            </div>

            <div className="flex flex-col items-center mb-6">
              <div className="h-16 w-16 rounded-full bg-white/10 flex items-center justify-center text-3xl">
                👤
              </div>

              <h3 className="text-lg font-semibold mt-3">
                {currentEmployee?.name || "N/A"}
              </h3>

              <p className="text-sm text-gray-400">
                {currentEmployee?.designation || "N/A"}
              </p>
            </div>

            <div className="space-y-4">
              {[
                ["Full Name", currentEmployee?.name],
                ["Email", currentEmployee?.email],
                ["Phone", currentEmployee?.phone],
                ["Department", currentEmployee?.department],
                ["Designation", currentEmployee?.designation],
                [
                  "Registered On",
                  currentEmployee?.createdAt
                    ? new Date(currentEmployee.createdAt).toLocaleDateString()
                    : "N/A",
                ],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex flex-col border-b border-white/10 pb-3"
                >
                  <span className="text-xs text-gray-400">{label}</span>
                  <span className="text-sm mt-1">{value || "N/A"}</span>
                </div>
              ))}
            </div>

            <div className="mt-6 space-y-3">
              <button
                onClick={() => setShowProfile(false)}
                className="w-full rounded-xl bg-cyan-600 hover:bg-cyan-700 py-3 font-medium transition"
              >
                Close
              </button>

              <button
                onClick={handleLogout}
                className="w-full rounded-xl bg-red-600 hover:bg-red-700 py-3 font-medium transition"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main */}
      <main className="p-4 md:p-6">
        <Cards dashboardData={dashboardData} />

        <div className="grid grid-cols-1 xl:grid-cols-5 gap-4 mt-6">
          <div className="xl:col-span-3">
            <DailyForm
              dashboardData={dashboardData}
              setDashboardData={setDashboardData}
            />
          </div>

          <div id="employee-ai" className="xl:col-span-2 scroll-mt-6">
            <Chatbot />
          </div>
        </div>

        <div className="mt-6">
          <LineChart />
        </div>

        <Footer />
      </main>
    </div>
  );
};

export default Employee;