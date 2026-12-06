import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Input, Select, message } from "antd";
import API_URL from "../../backend/config/api";
const RegisterEmployee = () => {
  const navigate = useNavigate();
  const [messageApi, contextHolder] = message.useMessage();
  const [loading, setLoading] = useState(false);

  const [employee, setEmployee] = useState({
    name: "",
    email: "",
    password: "",
    department: "",
    designation: "",
    phone: "",
  });

  const handleChange = (field, value) => {
    setEmployee({
      ...employee,
      [field]: value,
    });
  };

  const handleSubmit = async () => {
    const { name, email, password, department, designation, phone } = employee;

    if (
      !name.trim() ||
      !email.trim() ||
      !password.trim() ||
      !department ||
      !designation.trim() ||
      !phone.trim()
    ) {
      messageApi.error("Please fill all fields.");
      return;
    }

    if (password.length < 6) {
      messageApi.error("Password must contain at least 6 characters.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      messageApi.error("Please enter a valid email address.");
      return;
    }

    const phonePattern = /^\d{10}$/;

    if (!phonePattern.test(phone)) {
      messageApi.error("Please enter a valid 10-digit phone number.");
      return;
    }

    try {
      setLoading(true);

      const token = sessionStorage.getItem("token");

      const response = await fetch(
`${API_URL}/api/employees/register`,        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password,
            department,
            designation: designation.trim(),
            phone,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        messageApi.error(data.message || "Unable to register employee.");
        return;
      }

      messageApi.success("Employee registered successfully!");

      setEmployee({
        name: "",
        email: "",
        password: "",
        department: "",
        designation: "",
        phone: "",
      });
    } catch (error) {
      console.error("Employee registration error:", error);
      messageApi.error("Unable to connect to the backend.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b1120] p-6 text-white">
      {contextHolder}

      <div className="max-w-3xl mx-auto">
        <Button
          type="link"
          className="!text-cyan-400 !p-0 mb-6"
          onClick={() => navigate("/hr")}
        >
          ← Back to Dashboard
        </Button>

        <div className="bg-white/10 rounded-2xl p-8">
          <h1 className="text-2xl font-bold mb-2">Register New Employee</h1>

          <p className="text-gray-400 mb-8">
            Enter employee details to create a new employee profile.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block mb-2">Employee Name</label>
              <Input
                size="large"
                placeholder="Enter employee name"
                value={employee.name}
                onChange={(e) => handleChange("name", e.target.value)}
              />
            </div>

            <div>
              <label className="block mb-2">Email Address</label>
              <Input
                size="large"
                type="email"
                placeholder="Enter email address"
                value={employee.email}
                onChange={(e) => handleChange("email", e.target.value)}
              />
            </div>

            <div>
              <label className="block mb-2">Password</label>
              <Input.Password
                size="large"
                placeholder="Create employee password"
                value={employee.password}
                onChange={(e) => handleChange("password", e.target.value)}
              />
            </div>

            <div>
              <label className="block mb-2">Department</label>
              <Select
                size="large"
                className="w-full"
                placeholder="Select department"
                value={employee.department || undefined}
                onChange={(value) => handleChange("department", value)}
                options={[
                  { value: "Engineering", label: "Engineering" },
                  { value: "Sales", label: "Sales" },
                  { value: "Marketing", label: "Marketing" },
                  { value: "Support", label: "Support" },
                  { value: "HR", label: "HR" },
                  { value: "Finance", label: "Finance" },
                ]}
              />
            </div>

            <div>
              <label className="block mb-2">Designation</label>
              <Input
                size="large"
                placeholder="Enter designation"
                value={employee.designation}
                onChange={(e) => handleChange("designation", e.target.value)}
              />
            </div>

            <div>
              <label className="block mb-2">Phone Number</label>
              <Input
                size="large"
                placeholder="Enter 10-digit phone number"
                value={employee.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
              />
            </div>
          </div>

          <div className="flex justify-end mt-8">
            <Button
              size="large"
              loading={loading}
              onClick={handleSubmit}
              className="!bg-cyan-500 !text-white !border-none"
            >
              Register Employee
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterEmployee;