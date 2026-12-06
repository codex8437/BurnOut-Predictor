import API_URL from "../../backend/config/api";
import Chart from "../Components/HR/Chart";
import PieChart from "../Components/HR/PieChart";
import RiskAlert from "../Components/HR/RiskAlert";
import RiskDistribution from "../Components/HR/RiskDistribution";
import RiskFactors from "../Components/HR/RiskFactors";
import RecentEmpCheckIns from "../Components/HR/RecentEmpCheckIns";
import ChatbotHR from "../Components/HR/ChatbotHR";
import Footer from '../Components/HR/Footer'
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertOutlined,
  BellOutlined,
  ContainerOutlined,
  DesktopOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  PieChartOutlined,
  SearchOutlined,
  SettingOutlined,
  UserOutlined,
  UserAddOutlined,
} from "@ant-design/icons";
import { Button, Drawer, Input, Layout, Menu, Modal, Switch,message , theme } from "antd";
const { Header, Sider, Content } = Layout;


const HR = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [checkIns, setCheckIns] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
const [showSearchResults, setShowSearchResults] = useState(false);
const [showHRProfile, setShowHRProfile] = useState(false);
const [showNotifications, setShowNotifications] = useState(false);
const [notifications, setNotifications] = useState([]);
const [notificationsLoading, setNotificationsLoading] = useState(false);
const currentHR = JSON.parse(
  sessionStorage.getItem("currentHR") || "null"
);
const [activeSetting, setActiveSetting] = useState("");
const [showSettings, setShowSettings] = useState(false);
const [profileData, setProfileData] = useState({
  name: currentHR?.name || "",
  email: currentHR?.email || "",
  department: currentHR?.department || "",
  designation: currentHR?.designation || "",
  currentPassword: "",
  newPassword: "",
});

const [profileLoading, setProfileLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
  sessionStorage.removeItem("token");
  sessionStorage.removeItem("currentHR");
  navigate("/");
};

const handleProfileUpdate = async () => {
  try {
    setProfileLoading(true);

    const token = sessionStorage.getItem("token");

    const response = await fetch(
      `${API_URL}/api/hr/profile`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(profileData),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to update profile.");
    }

    sessionStorage.setItem("currentHR", JSON.stringify(data.hr));

    setProfileData({
      ...data.hr,
      currentPassword: "",
      newPassword: "",
    });

    message.success("Profile updated successfully!");
  } catch (error) {
    message.error(error.message);
  } finally {
    setProfileLoading(false);
  }
};

const fetchNotifications = async () => {
  try {
    setNotificationsLoading(true);

    const token = sessionStorage.getItem("token");

    const response = await fetch(
      `${API_URL}/api/hr/notifications`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to fetch notifications.");
    }

    setNotifications(data.notifications);
  } catch (error) {
    message.error(error.message);
  } finally {
    setNotificationsLoading(false);
  }
};
useEffect(() => {
  fetchNotifications();
}, []);
  const [hrTheme, setHrTheme] = useState(
  localStorage.getItem("hrTheme") || "dark"
);

useEffect(() => {
  const fetchDashboardData = async () => {
    try {
      const token = sessionStorage.getItem("token");

      const response = await fetch(`${API_URL}/api/checkins`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Unable to fetch employee check-ins.");
      }

      const data = await response.json();

      setCheckIns(data.checkIns);

      const employeeResponse = await fetch(
        `${API_URL}/api/employees`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!employeeResponse.ok) {
        throw new Error("Unable to fetch employees.");
      }

      const employeeData = await employeeResponse.json();

      const formattedEmployees = employeeData.employees.map((employee) => ({
        ...employee,
        id: employee._id,
      }));

      setEmployees(formattedEmployees);
    } catch (error) {
      console.error("Error loading HR dashboard data:", error);
    }
  };

  fetchDashboardData();
}, []);

const latestCheckIns = Object.values(
  checkIns.reduce((employees, checkIn) => {
    const id = checkIn.employeeId;

    if (
      !employees[id] ||
      new Date(checkIn.date) > new Date(employees[id].date)
    ) {
      employees[id] = checkIn;
    }

    return employees;
  }, {})
);

const today = new Date().toDateString();

const totalCheckIns = checkIns.filter(
  (item) => new Date(item.date).toDateString() === today
).length;
const totalEmployees = latestCheckIns.length;

const atRiskEmployees = latestCheckIns.filter(
  (employee) => employee.riskLevel === "High"
).length;

const averageRiskScore = totalEmployees
  ? Math.round(
      latestCheckIns.reduce(
        (total, employee) => total + employee.score,
        0
      ) / totalEmployees
    )
  : 0;

const engagementRate = totalEmployees
  ? Math.round(
      (latestCheckIns.reduce(
        (total, employee) => total + employee.formData.engagement,
        0
      ) / totalEmployees) * 10
    )
  : 0;

  useEffect(() => {
    const handleResize = () => {
      setCollapsed(window.innerWidth < 768);
    };

    // Check when component loads
    handleResize();

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();


  const filteredSearchEmployees = employees.filter((employee) =>
  employee.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
  employee.email?.toLowerCase().includes(searchQuery.toLowerCase())
);

const handleEmployeeSearch = (employee) => {
  setSearchQuery("");
  setShowSearchResults(false);

  navigate("/hr/reports", {
    state: {
      employeeId: employee.id,
      scrollToRiskAnalysis: true,
    },
  });
};
const handleDashboardEmployeeClick = (employee) => {
  const employeeId =
    typeof employee.employeeId === "object"
      ? employee.employeeId?._id || employee.employeeId?.id
      : employee.employeeId;

  if (!employeeId) return;

  navigate("/hr/reports", {
    state: {
      employeeId,
      scrollToRiskAnalysis: true,
    },
  });
};

const handleDepartmentClick = (departmentName) => {
  navigate("/hr/reports", {
    state: {
      departmentName,
      scrollToRiskAnalysis: true,
    },
  });
};
  return (
    <div>

   
    <Layout className="h-screen m-2">
      <Sider
        className="my-3  overflow-hidden rounded-2xl"
        width={280}
        trigger={null}
        collapsible
        collapsed={collapsed}
      >
        <div className="demo-logo-vertical" />
       <Menu
  theme="dark"
  mode="inline"
  defaultSelectedKeys={["1"]}
  onClick={({ key }) => {
    if (key === "3") {
      navigate("/hr/reports");
    }

    if (key === "7") {
      navigate("/hr/register-employee");
    }

    if (key === "1") {
      navigate("/hr");
    }
    if (key === "4") {
  navigate("/hr/alerts");
}

if (key === "profile") {
  setShowHRProfile(true);
}

if (
  key === "5" ||
  key === "6" ||
  key === "8"
) {
  setActiveSetting(key);
  setShowSettings(true);
}
  }}
  items={[
            {
              key: "0",
              label: (
                <div className=" bg-w flex flex-col justify-center py-7  leading-tight ">
                  <div className="leading-tight flex items-center justify-center gap-2">
                    <div className="text-[23px]  font-bold tracking-wide text-white">
                      BurnOut
                    </div>
                    <div className="text-[15px] font-medium tracking-wider text-cyan-400 pt-2">
                      PREDICTOR
                    </div>
                  </div>
                  <div className="flex justify-center">
                    Predict.Prevent.Protect
                  </div>
                </div>
              ),
              className: "!h-auto !cursor-default !bg-transparent",
              disabled: true,
            },
            { key: "1", icon: <PieChartOutlined />, label: "Dashboard" },
            { key: "3", icon: <ContainerOutlined />, label: "Reports" },
            { key: "4", icon: <AlertOutlined />, label: "Alerts" },
           {
  key: "7",
  icon: <UserAddOutlined />,
  label: "Register Employee",
},

          {
  key: "sub1",
  label: "Settings",
  icon: <SettingOutlined />,
  children: [
    { key: "5", label: "Profile Settings" },
    { key: "6", label: "Appearance" },
    { key: "8", label: "Notifications" },
  ],
},
            {
  key: "space",
  className: "!h-20 !cursor-default",
  disabled: true,
  label: "",
},
            {
              key: "profile",
              icon: <UserOutlined />,
              label: "HR Profile",
            },
          ]}
        />
      </Sider>
      <Layout className="my-3 ml-3 overflow-hidden rounded-2xl bg-[#0b1120]">
        <Header className="  !w-full !h-16 !p-0 !bg-[#0b1120] !text-white rounded-2xl flex items-center justify-between overflow-visible">
          <Button
            className="!text-white hover:!bg-white/10"
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            style={{
              fontSize: "16px",
              width: 64,
              height: 64,
            }}
          />

          <div className="flex items-center gap-2 !shrink-0 !ml-auto mr-3">
            {/* Search */}
            {/* Search */}
<div className="hidden sm:flex relative items-center rounded-lg bg-white/10 px-3 h-9 w-64">
  <SearchOutlined className="text-gray-400 mr-2" />

  <input
    type="text"
    placeholder="Search employees..."
    value={searchQuery}
    onChange={(e) => {
      setSearchQuery(e.target.value);
      setShowSearchResults(true);
    }}
    onFocus={() => setShowSearchResults(true)}
    className="w-full bg-transparent outline-none border-none text-white placeholder:text-gray-400 text-sm"
  />

  {showSearchResults && searchQuery.trim() && (
    <div className="absolute top-11 left-0 w-full z-50 bg-[#111c30] border border-white/10 rounded-xl shadow-xl max-h-64 overflow-y-auto">

      {filteredSearchEmployees.length > 0 ? (
        filteredSearchEmployees.map((employee) => (
          <button
            key={employee.id}
            onClick={() => handleEmployeeSearch(employee)}
            className="w-full text-left px-4 py-3 hover:bg-white/10 border-b border-white/5"
          >
            <p className="text-sm text-white font-medium">
              {employee.name}
            </p>

            <p className="text-xs text-gray-400 mt-1">
              {employee.department} · {employee.email}
            </p>
          </button>
        ))
      ) : (
        <p className="text-sm text-gray-400 p-4">
          No employees found.
        </p>
      )}

    </div>
  )}
</div>

            {/* Search button - mobile */}
            <Button
              type="text"
              icon={<SearchOutlined />}
              className="!flex sm:!hidden !text-white hover:!bg-white/10"
            />

            {/* Notification */}
           <Button
  type="text"
  icon={<BellOutlined />}
  onClick={() => setShowNotifications(true)}
  className="!text-white hover:!bg-white/10 !shrink-0"
/>
          </div>
        </Header>
<Content className="overflow-y-auto mt-2 rounded-2xl bg-[#0b1120] p-6 text-white scrollbar-hide">
               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
  <div className="bg-white/10 rounded-xl p-5 text-white">
    <h2 className="text-sm text-gray-400">Employees Checked In</h2>
    <p className="text-3xl font-bold mt-2">{totalCheckIns}</p>
  </div>

  <div className="bg-white/10 rounded-xl p-5 text-white">
    <h2 className="text-sm text-gray-400">At Risk Employees</h2>
    <p className="text-3xl font-bold mt-2">{atRiskEmployees}</p>
    <p className="text-xs text-red-400">High Risk</p>
  </div>

  <div className="bg-white/10 rounded-xl p-5 text-white">
    <h2 className="text-sm text-gray-400">Average Risk Score</h2>
    <p className="text-3xl font-bold mt-2">{averageRiskScore}/100</p>
  </div>

  <div className="bg-white/10 rounded-xl p-5 text-white">
    <h2 className="text-sm text-gray-400">Engagement Rate</h2>
    <p className="text-3xl font-bold mt-2">{engagementRate}%</p>
  </div>
</div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mt-6">
            {/* Graph - 60% */}
            <div className="xl:col-span-3 min-w-0 min-h-[350px] rounded-2xl bg-white/10 p-5">
              <h2 className="text-lg font-semibold text-white mb-4">
                Burnout Risk Trend
              </h2>
                <Chart checkIns={checkIns} />            
                </div>
            <div className="xl:col-span-1 min-w-0 min-h-[350px] rounded-2xl bg-white/10 p-5">
              <h2 className="text-lg font-semibold text-white mb-2">
                Department-wise Risk
              </h2>
<PieChart
  checkIns={checkIns}
  employees={employees}
  onDepartmentClick={handleDepartmentClick}
/>            </div>
            <div className="xl:col-span-1 min-w-0 min-h-[350px] rounded-2xl bg-white/10 p-5">
              <h2 className="text-lg font-semibold text-white mb-4">
                Recent Employee Check-ins
              </h2>
<RecentEmpCheckIns
  checkIns={checkIns}
  onEmployeeClick={handleDashboardEmployeeClick}
/>            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-6">
            <RiskDistribution checkIns={latestCheckIns}/>
            <RiskFactors checkIns={latestCheckIns}  />
<RiskAlert
  checkIns={latestCheckIns}
  onEmployeeClick={handleDashboardEmployeeClick}
/>          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-6">
            <ChatbotHR />
          </div>
        </Content>
      </Layout>
    </Layout>
       
<Drawer
  title="HR Profile"
  placement="right"
  width={360}
  open={showHRProfile}
  onClose={() => setShowHRProfile(false)}
  styles={{
    body: {
      background: "#0b1120",
      color: "white",
    },
    header: {
      background: "#111827",
      color: "white",
      borderBottom: "1px solid #1e293b",
    },
  }}
>
  <div className="flex flex-col items-center text-center">

    <div className="w-24 h-24 rounded-full bg-cyan-500/20 border-2 border-cyan-400 flex items-center justify-center text-3xl font-bold text-cyan-400">
      {currentHR?.name?.charAt(0).toUpperCase() || "H"}
    </div>

    <h2 className="text-xl font-semibold text-white mt-4">
      {currentHR?.name || "HR"}
    </h2>

    <p className="text-gray-400 text-sm">
      {currentHR?.designation || "HR Account"}
    </p>

  </div>

  <div className="mt-8 space-y-5">

    <div>
      <p className="text-gray-400 text-sm">Full Name</p>
      <p className="text-white mt-1">
        {currentHR?.name || "Not available"}
      </p>
    </div>

    <div>
      <p className="text-gray-400 text-sm">Email Address</p>
      <p className="text-white mt-1">
        {currentHR?.email || "Not available"}
      </p>
    </div>

    <div>
      <p className="text-gray-400 text-sm">Department</p>
      <p className="text-white mt-1">
        {currentHR?.department || "Not available"}
      </p>
    </div>

    <div>
      <p className="text-gray-400 text-sm">Designation</p>
      <p className="text-white mt-1">
        {currentHR?.designation || "Not available"}
      </p>
    </div>

    <div>
      <p className="text-gray-400 text-sm">Account Status</p>
      <span className="inline-block mt-1 px-3 py-1 rounded-full text-xs bg-green-500/20 text-green-400">
        Active
      </span>
    </div>

  </div>

  
<div className="mt-10 space-y-3">
  <Button
    block
    onClick={() => setShowHRProfile(false)}
  >
    Close Profile
  </Button>

  <Button
    block
    danger
    onClick={handleLogout}
  >
    Logout
  </Button>
</div>

</Drawer>
<Drawer
  title="Notifications"
  placement="right"
  width={380}
  open={showNotifications}
  onClose={() => setShowNotifications(false)}
  styles={{
    body: {
      background: "#0b1120",
      color: "white",
    },
    header: {
      background: "#111827",
      color: "white",
      borderBottom: "1px solid #1e293b",
    },
  }}
>
  {notificationsLoading ? (
    <p className="text-gray-400 text-center">Loading notifications...</p>
  ) : notifications.length === 0 ? (
    <p className="text-gray-400 text-center">
      No notifications yet.
    </p>
  ) : (
    <div className="flex flex-col gap-3">
      {notifications.map((notification) => (
        <div
          key={notification._id}
          className="p-4 rounded-lg border border-gray-700 bg-gray-800"
        >
          <div className="flex justify-between items-center mb-2">
            <span
              className={`text-sm font-semibold ${
                notification.type === "High"
                  ? "text-red-400"
                  : notification.type === "Medium"
                  ? "text-orange-400"
                  : "text-green-400"
              }`}
            >
              {notification.type === "AllCheckedIn"
                ? "Daily Check-in Complete"
                : notification.type === "Medium"
                ? "Moderate Risk"
                : "High Risk"}
            </span>
          </div>

          <p className="text-gray-200 text-sm">
            {notification.message}
          </p>

          {notification.score !== undefined && (
            <p className="text-gray-400 text-xs mt-2">
              Risk Score: {notification.score}/100
            </p>
          )}

          <p className="text-gray-500 text-xs mt-2">
            {new Date(notification.date).toLocaleString()}
          </p>
        </div>
      ))}
    </div>
  )}
</Drawer>
<Drawer
  title="Settings"
  placement="right"
  width={380}
  open={showSettings}
  onClose={() => setShowSettings(false)}
  styles={{
    body: {
      background: "#0b1120",
      color: "white",
    },
    header: {
      background: "#111827",
      color: "white",
      borderBottom: "1px solid #1e293b",
    },
  }}
>
{activeSetting === "5" && (
  <div>
    <h2 className="text-lg font-semibold text-white mb-4">
      Profile Settings
    </h2>

    <p className="text-gray-400 text-sm mb-4">
      Manage your HR account information.
    </p>

    <div className="space-y-4">
      <div>
        <label className="text-gray-400 text-sm">Full Name</label>
        <Input
          value={profileData.name}
          onChange={(e) =>
            setProfileData({ ...profileData, name: e.target.value })
          }
          className="mt-2"
        />
      </div>

      <div>
        <label className="text-gray-400 text-sm">Email Address</label>
        <Input
          type="email"
          value={profileData.email}
          onChange={(e) =>
            setProfileData({ ...profileData, email: e.target.value })
          }
          className="mt-2"
        />
      </div>

      <div>
        <label className="text-gray-400 text-sm">Department</label>
        <Input
          value={profileData.department}
          onChange={(e) =>
            setProfileData({ ...profileData, department: e.target.value })
          }
          className="mt-2"
        />
      </div>

      <div>
        <label className="text-gray-400 text-sm">Designation</label>
        <Input
          value={profileData.designation}
          onChange={(e) =>
            setProfileData({ ...profileData, designation: e.target.value })
          }
          className="mt-2"
        />
      </div>

      <div className="border-t border-gray-700 pt-4">
        <h3 className="text-white font-medium mb-3">
          Change Password
        </h3>

        <label className="text-gray-400 text-sm">Current Password</label>
        <Input.Password
          value={profileData.currentPassword}
          onChange={(e) =>
            setProfileData({
              ...profileData,
              currentPassword: e.target.value,
            })
          }
          placeholder="Enter current password"
          className="mt-2 mb-4"
        />

        <label className="text-gray-400 text-sm">New Password</label>
        <Input.Password
          value={profileData.newPassword}
          onChange={(e) =>
            setProfileData({
              ...profileData,
              newPassword: e.target.value,
            })
          }
          placeholder="Enter new password"
          className="mt-2"
        />

        <p className="text-gray-500 text-xs mt-2">
          Leave both password fields empty if you don't want to change your password.
        </p>
      </div>

      <Button
        type="primary"
        block
        loading={profileLoading}
        onClick={handleProfileUpdate}
        className="!bg-cyan-600 hover:!bg-cyan-500 !h-10 !font-medium"
      >
        Save Changes
      </Button>
    </div>
  </div>
)}
  {activeSetting === "6" && (
  <div>
    <h2 className="text-lg font-semibold text-white mb-4">
      Appearance
    </h2>

    <p className="text-gray-400 text-sm mb-5">
      Choose your dashboard appearance.
    </p>

    <div className="space-y-3">
      <button
        onClick={() => {
          localStorage.setItem("hrTheme", "dark");
          setHrTheme("dark");
        }}
        className={`w-full p-4 rounded-lg border text-left ${
          hrTheme === "dark"
            ? "border-cyan-400 bg-cyan-500/10"
            : "border-gray-700"
        }`}
      >
        <p className="font-medium text-white">Dark Mode</p>
        <p className="text-gray-400 text-sm">
          Dark navy dashboard appearance.
        </p>
      </button>

      <button
        onClick={() => {
          localStorage.setItem("hrTheme", "light");
          setHrTheme("light");
        }}
        className={`w-full p-4 rounded-lg border text-left ${
          hrTheme === "light"
            ? "border-cyan-400 bg-cyan-500/10"
            : "border-gray-700"
        }`}
      >
        <p className="font-medium text-white">Light Mode</p>
        <p className="text-gray-400 text-sm">
          Light dashboard appearance.
        </p>
      </button>
    </div>
  </div>
)}

  {activeSetting === "8" && (
    <div>
      <h2 className="text-lg font-semibold text-white mb-4">
        Notifications
      </h2>

      <p className="text-gray-400 text-sm mb-5">
        Manage your HR notification preferences.
      </p>

      {[
        "High Risk Employee Alerts",
        "Medium Risk Employee Alerts",
        "New Employee Registration",
        "Daily Check-in Notifications",
      ].map((item, index) => (
        <div
          key={item}
          className="flex justify-between items-center py-4 border-b border-gray-800"
        >
          <span className="text-gray-300 text-sm">{item}</span>

          <Switch
            defaultChecked
            onChange={(checked) => {
              const settings = JSON.parse(
                localStorage.getItem("hrNotifications") || "{}"
              );

              settings[item] = checked;

              localStorage.setItem(
                "hrNotifications",
                JSON.stringify(settings)
              );
            }}
          />
        </div>
      ))}
    </div>
  )}
</Drawer>
       <div className = 'flex items-center justify-center'>
        <Footer/>
       </div>
     </div>
  );
};
export default HR;
