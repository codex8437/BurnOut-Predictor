import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Input, Select, message } from "antd";
import API_URL from "../../backend/config/api";
const RegisterCompany = () => {
  const navigate = useNavigate();
  const [messageApi, contextHolder] = message.useMessage();
  const [loading, setLoading] = useState(false);

  const [company, setCompany] = useState({
    companyName: "",
    companyEmail: "",
    companyPhone: "",
    name: "",
    email: "",
    password: "",
    department: "",
    designation: "",
  });

  const handleChange = (field, value) => {
    setCompany({
      ...company,
      [field]: value,
    });
  };

  const handleSubmit = async () => {
    const {
      companyName,
      companyEmail,
      companyPhone,
      name,
      email,
      password,
      department,
      designation,
    } = company;

    if (
      !companyName.trim() ||
      !companyEmail.trim() ||
      !companyPhone.trim() ||
      !name.trim() ||
      !email.trim() ||
      !password.trim() ||
      !department ||
      !designation.trim()
    ) {
      messageApi.error("Please fill all fields.");
      return;
    }

    if (password.length < 6) {
      messageApi.error("Password must contain at least 6 characters.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phonePattern = /^\d{10}$/;

    if (!emailPattern.test(companyEmail) || !emailPattern.test(email)) {
      messageApi.error("Please enter valid email addresses.");
      return;
    }

    if (
      !phonePattern.test(companyPhone) 
    ) {
      messageApi.error("Please enter a valid 10-digit company phone number.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
       `${API_URL}/api/companies/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            companyName: companyName.trim(),
            companyEmail: companyEmail.trim().toLowerCase(),
            companyPhone: companyPhone.trim(),
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password,
            department,
            designation: designation.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        messageApi.error(data.message || "Unable to register company.");
        return;
      }

      messageApi.success("Company registered successfully!");

      setTimeout(() => {
        navigate("/");
      }, 1000);
    } catch (error) {
      console.error("Company registration error:", error);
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
          onClick={() => navigate("/")}
        >
          ← Back to Login
        </Button>

        <div className="bg-white/10 rounded-2xl p-8">
          <h1 className="text-2xl font-bold mb-2">
            Register Your Company
          </h1>

          <p className="text-gray-400 mb-8">
            Create your company account and HR administrator profile.
          </p>

          <h2 className="text-lg font-semibold mb-5 text-cyan-400">
            Company Details
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block mb-2">Company Name</label>
              <Input
                size="large"
                placeholder="Enter company name"
                value={company.companyName}
                onChange={(e) =>
                  handleChange("companyName", e.target.value)
                }
              />
            </div>

            <div>
              <label className="block mb-2">Company Email</label>
              <Input
                size="large"
                type="email"
                placeholder="Enter company email"
                value={company.companyEmail}
                onChange={(e) =>
                  handleChange("companyEmail", e.target.value)
                }
              />
            </div>

            <div>
              <label className="block mb-2">Company Phone</label>
              <Input
                size="large"
                placeholder="Enter 10-digit phone number"
                value={company.companyPhone}
                onChange={(e) =>
                  handleChange("companyPhone", e.target.value)
                }
              />
            </div>
          </div>

          <h2 className="text-lg font-semibold mt-8 mb-5 text-cyan-400">
            HR Administrator Details
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block mb-2">HR Name</label>
              <Input
                size="large"
                placeholder="Enter HR name"
                value={company.name}
                onChange={(e) => handleChange("name", e.target.value)}
              />
            </div>

            <div>
              <label className="block mb-2">HR Email</label>
              <Input
                size="large"
                type="email"
                placeholder="Enter HR email"
                value={company.email}
                onChange={(e) => handleChange("email", e.target.value)}
              />
            </div>

            <div>
              <label className="block mb-2">Password</label>
              <Input.Password
                size="large"
                placeholder="Create password"
                value={company.password}
                onChange={(e) => handleChange("password", e.target.value)}
              />
            </div>

            <div>
              <label className="block mb-2">Department</label>
              <Select
                size="large"
                className="w-full"
                placeholder="Select department"
                value={company.department || undefined}
                onChange={(value) => handleChange("department", value)}
                options={[
                  { value: "HR", label: "HR" },
                  { value: "Administration", label: "Administration" },
                  { value: "Management", label: "Management" },
                ]}
              />
            </div>

            <div>
              <label className="block mb-2">Designation</label>
              <Input
                size="large"
                placeholder="Enter designation"
                value={company.designation}
                onChange={(e) =>
                  handleChange("designation", e.target.value)
                }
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
              Register Company
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterCompany;