import { useNavigate } from "react-router-dom";
import { useState } from "react";
import API_URL from "../../backend/config/api";

function Login() {
  const [role, setRole] = useState("employee");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      setError("Please enter email and password");
      return;
    }

    setError("");

    try {
      setLoading(true);

      const loginURL =
        role === "employee"
          ? `${API_URL}/api/employees/login`
          : `${API_URL}/api/hr/login`;

      const response = await fetch(loginURL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await response.json();
      console.log("HR Login Response:", data);

      if (!response.ok) {
        setError(data.message || "Invalid email or password.");
        return;
      }

      sessionStorage.setItem("token", data.token);

      if (role === "employee") {
        sessionStorage.setItem(
          "currentEmployee",
          JSON.stringify(data.employee)
        );
        console.log("Saved token:", sessionStorage.getItem("token"));
        console.log("Saved HR:", sessionStorage.getItem("currentHR"));

        navigate("/employee");
      } else {
        sessionStorage.setItem("currentHR", JSON.stringify(data.hr));

        navigate("/hr");
      }
    } catch (error) {
      console.error("Login error:", error);
      setError("Unable to login. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-[#E8E1DC] bg-white p-10 shadow-[0_20px_60px_rgba(80,50,30,0.08)]">
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-[#B85C38]">
          <span className="text-lg font-bold text-white">BP</span>
        </div>

        <h1 className="text-center text-3xl font-bold tracking-tight text-[#292522]">
          BurnoutPredictor
        </h1>

        <p className="mt-2 text-center text-sm text-[#77716C]">
          Predict. Prevent. Protect.
        </p>

        <form onSubmit={handleLogin} className="mt-8">
          <label className="mb-2 block text-sm font-medium text-[#49433F]">
            Login as
          </label>

          <div className="mb-6 flex gap-3">
            <button
              type="button"
              onClick={() => {
                setRole("employee");
                setError("");
              }}
              className={`flex-1 rounded-lg border py-3 text-sm font-medium transition ${role === "employee" ? "border-[#B85C38] bg-[#B85C38] text-white" : "border-[#DED6D0] bg-white text-[#77716C] hover:bg-[#F8F7F4]"}`}
            >
              Employee
            </button>

            <button
              type="button"
              onClick={() => {
                setRole("hr");
                setError("");
              }}
              className={`flex-1 rounded-lg border py-3 text-sm font-medium transition ${role === "hr" ? "border-[#B85C38] bg-[#B85C38] text-white" : "border-[#DED6D0] bg-white text-[#77716C] hover:bg-[#F8F7F4]"}`}
            >
              HR
            </button>
          </div>

          <label className="mb-2 block text-sm font-medium text-[#49433F]">
            Email
          </label>

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            className="mb-5 w-full rounded-lg border border-[#DED6D0] bg-[#FCFBFA] px-4 py-3 text-sm text-[#292522] outline-none placeholder:text-[#A49D97] focus:border-[#B85C38]"
          />

          <label className="mb-2 block text-sm font-medium text-[#49433F]">
            Password
          </label>

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            className="mb-5 w-full rounded-lg border border-[#DED6D0] bg-[#FCFBFA] px-4 py-3 text-sm text-[#292522] outline-none placeholder:text-[#A49D97] focus:border-[#B85C38]"
          />

          {error && (
            <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#B85C38] py-3.5 text-sm font-semibold text-white transition hover:bg-[#9F4D30] disabled:opacity-60"
          >
            {loading
              ? "Logging in..."
              : `Login as ${role === "employee" ? "Employee" : "HR"}`}
          </button>
        </form>

        <div className="mt-6 border-t border-[#E8E1DC] pt-5 text-center">
          <p className="text-sm text-[#77716C]">New company?</p>

          <button
            type="button"
            onClick={() => navigate("/register-company")}
            className="mt-2 text-sm font-semibold text-[#B85C38] hover:text-[#9F4D30] transition"
          >
            Register Your Company →
          </button>
        </div>

        <p className="mt-5 text-center text-xs text-[#A49D97]">
          Prototype • Demo Login
        </p>
      </div>
    </div>
  );
}

export default Login;