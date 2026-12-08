import { useEffect, useRef, useState } from "react";
import API_URL from "../../../backend/config/api";
import {
  ExpandOutlined,
  CloseOutlined,
  FullscreenOutlined,
  FullscreenExitOutlined,
} from "@ant-design/icons";

export default function AIInsight({
  sidebarOpen = false,
  onCloseSidebar,
}) {
  const [messages, setMessages] = useState([
    {
      sender: "ai",
      text: "Hello! I can help you understand employee burnout risks and identify important patterns.",
    },
  ]);

  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  const inputRef = useRef(null);

  useEffect(() => {
    if (!isLoading) {
      setElapsedTime(0);
      return;
    }

    const interval = setInterval(() => {
      setElapsedTime((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isLoading]);

  useEffect(() => {
    if (sidebarOpen) {
      setExpanded(false);
      setFullscreen(false);
    }
  }, [sidebarOpen]);

  const handleSend = async (messageText = input) => {
    const text = messageText.trim();

    if (!text || isLoading) return;

    setMessages((prev) => [
      ...prev,
      {
        sender: "user",
        text,
      },
    ]);

    setInput("");
    setIsLoading(true);

    try {
      if (text === "Show all employees' latest check-ins.") {
        const response = await fetch(
          `${API_URL}/api/hr/ai/latest-checkins`,
          {
            headers: {
              Authorization: `Bearer ${sessionStorage.getItem("token")}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to fetch check-ins.");
        }

        setMessages((prev) => [
          ...prev,
          {
            sender: "ai",
            type: "latestCheckins",
            data,
          },
        ]);
      } else if (text === "Show high-risk employees.") {
        const response = await fetch(
          `${API_URL}/api/hr/ai/high-risk-employees`,
          {
            headers: {
              Authorization: `Bearer ${sessionStorage.getItem("token")}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to fetch high-risk employees."
          );
        }

        setMessages((prev) => [
          ...prev,
          {
            sender: "ai",
            type: "highRiskEmployees",
            data,
          },
        ]);
      } else if (text.toLowerCase().startsWith("tell me about ")) {
        const employeeName = text.substring(14).trim();

        if (!employeeName) {
          throw new Error("Please enter an employee name.");
        }

        const response = await fetch(
          `${API_URL}/api/hr/ai/analyze-employee`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${sessionStorage.getItem("token")}`,
            },
            body: JSON.stringify({ employeeName }),
          }
        );

        const data = await response.json();

        if (!response.ok) {
          if (response.status === 409 && data.matches) {
            const matches = data.matches
              .map(
                (employee) =>
                  `${employee.name} (${employee.designation})`
              )
              .join(", ");

            throw new Error(`${data.message} Found: ${matches}`);
          }

          throw new Error(data.message || "Unable to analyze employee.");
        }

        setMessages((prev) => [
          ...prev,
          {
            sender: "ai",
            type: "employeeAnalysis",
            data,
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            sender: "ai",
            text: "Please use one of the suggested actions.",
          },
        ]);
      }
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: error.message || "Something went wrong. Please try again.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleIndividualAnalysis = () => {
    setInput("Tell me about ");
    inputRef.current?.focus();
  };

  const suggestions = [
    {
      title: "Latest Employee Check-ins",
      message: "Show all employees' latest check-ins.",
    },
    {
      title: "High-Risk Employees",
      message: "Show high-risk employees.",
    },
  ];

  return (
    <>
      {expanded && !sidebarOpen && (
        <div className="fixed inset-0 z-[999] bg-black/80" />
      )}

      <div
        className={`min-w-0 rounded-2xl border border-white/10 p-5 flex flex-col shadow-2xl ${
          expanded
            ? fullscreen
              ? "fixed inset-0 z-[1000] w-screen h-screen rounded-none bg-[#111c30]"
              : "fixed z-[1000] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[95vw] max-w-6xl h-[85vh] bg-[#111c30]"
            : "bg-white/10"
        }`}
      >
        {sidebarOpen ? (
          <>
            <h2 className="text-lg font-semibold text-white mb-4">
              AI Insights
            </h2>

            <div className="h-[280px] flex items-center justify-center">
              <button
                onClick={onCloseSidebar}
                className="px-5 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium transition"
              >
                Close Sidebar to See Content
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  AI Insights
                </h2>

                <p className="text-xs text-gray-400 mt-1">
                  BurnoutPredict AI Assistant
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs text-green-400">Online</span>
                <div className="h-2 w-2 rounded-full bg-green-400"></div>

                {!expanded ? (
                  <button
                    onClick={() => setExpanded(true)}
                    className="text-gray-400 hover:text-cyan-400 text-lg ml-2"
                    title="Expand chat"
                  >
                    <ExpandOutlined />
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => setFullscreen(!fullscreen)}
                      className="text-gray-400 hover:text-cyan-400 text-xl ml-2"
                      title={fullscreen ? "Exit fullscreen" : "Fullscreen"}
                    >
                      {fullscreen ? (
                        <FullscreenExitOutlined />
                      ) : (
                        <FullscreenOutlined />
                      )}
                    </button>

                    <button
                      onClick={() => {
                        setExpanded(false);
                        setFullscreen(false);
                      }}
                      className="text-gray-400 hover:text-white text-xl"
                      title="Close"
                    >
                      <CloseOutlined />
                    </button>
                  </>
                )}
              </div>
            </div>

            <div
              className={`${
                expanded ? "flex-1" : "h-[300px]"
              } min-h-0 overflow-y-auto space-y-4 pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}
            >
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${
                    message.sender === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[95%] rounded-2xl px-4 py-3 text-sm leading-6 ${
                      message.sender === "user"
                        ? "bg-cyan-500/20 text-cyan-100 rounded-br-md"
                        : "bg-white/10 text-gray-200 rounded-bl-md border border-white/5"
                    }`}
                  >
                    {message.type === "latestCheckins" ? (
                      <div className="w-full space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="rounded-xl bg-cyan-500/10 border border-cyan-400/20 p-4">
                            <p className="text-xs text-gray-400">
                              Employees Checked In
                            </p>

                            <p className="text-2xl font-bold text-white mt-1">
                              {message.data.totalEmployees}
                            </p>
                          </div>

                          <div className="rounded-xl bg-cyan-500/10 border border-cyan-400/20 p-4">
                            <p className="text-xs text-gray-400">
                              Average Risk Score
                            </p>

                            <p className="text-2xl font-bold text-cyan-300 mt-1">
                              {message.data.averageRiskScore}/100
                            </p>
                          </div>
                        </div>

                        <div className="overflow-x-auto rounded-xl border border-white/10">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-white/10 text-gray-300">
                              <tr>
                                <th className="p-3">
                                  Employee Name (Designation)
                                </th>
                                <th className="p-3">Risk Score</th>
                                <th className="p-3">Main Causes</th>
                              </tr>
                            </thead>

                            <tbody>
                              {message.data.employees.map((employee, index) => (
                                <tr
                                  key={index}
                                  className="border-t border-white/10 text-gray-300"
                                >
                                  <td className="p-3">
                                    <p className="font-medium text-white">
                                      {employee.employeeName}
                                    </p>

                                    <p className="text-gray-500 mt-1">
                                      {employee.designation}
                                    </p>
                                  </td>

                                  <td className="p-3">
                                    <span
                                      className={`font-semibold ${
                                        employee.riskLevel === "High"
                                          ? "text-red-400"
                                          : employee.riskLevel === "Medium"
                                          ? "text-amber-400"
                                          : "text-green-400"
                                      }`}
                                    >
                                      {employee.score}/100
                                    </span>

                                    <p className="text-gray-500 mt-1">
                                      {employee.riskLevel}
                                    </p>
                                  </td>

                                  <td className="p-3">
                                    {Array.isArray(employee.topFactors)
                                      ? employee.topFactors.join(", ")
                                      : typeof employee.topFactors === "string"
                                      ? employee.topFactors
                                      : employee.topFactors &&
                                        typeof employee.topFactors === "object"
                                      ? Object.keys(employee.topFactors).join(", ")
                                      : "Not available"}
                                  </td>
                                </tr>
                              ))}

                              {message.data.employees.length === 0 && (
                                <tr>
                                  <td
                                    colSpan="3"
                                    className="p-4 text-center text-gray-400"
                                  >
                                    No employee check-ins available.
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>

                        <div className="rounded-xl bg-red-500/10 border border-red-400/20 p-4">
                          <h3 className="text-sm font-semibold text-red-300 mb-3">
                            High-Risk Employees
                          </h3>

                          {message.data.highRiskEmployees.length > 0 ? (
                            <div className="space-y-2">
                              {message.data.highRiskEmployees.map(
                                (employee, index) => (
                                  <div
                                    key={index}
                                    className="flex justify-between gap-3 text-sm"
                                  >
                                    <span className="text-gray-200">
                                      {employee.employeeName} ({employee.designation})
                                    </span>

                                    <span className="text-red-400 font-semibold">
                                      {employee.score}/100
                                    </span>
                                  </div>
                                )
                              )}
                            </div>
                          ) : (
                            <p className="text-sm text-gray-400">
                              No employees are currently classified as High Risk.
                            </p>
                          )}
                        </div>

                        {message.data.aiInsight && (
                          <div className="rounded-xl bg-cyan-500/10 border border-cyan-400/20 p-4">
                            <h3 className="text-sm font-semibold text-cyan-300 mb-3">
                              AI Analysis & Recommendations
                            </h3>

                            <div className="text-sm text-gray-200 leading-7 whitespace-pre-wrap">
                              {message.data.aiInsight}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : message.type === "highRiskEmployees" ? (
                      <div className="w-full space-y-4">
                        <div className="rounded-xl bg-red-500/10 border border-red-400/20 p-4">
                          <p className="text-xs text-gray-400">
                            Total High-Risk Employees
                          </p>

                          <p className="text-2xl font-bold text-red-400 mt-1">
                            {message.data.totalHighRiskEmployees}
                          </p>
                        </div>

                        <div className="overflow-x-auto rounded-xl border border-white/10">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-white/10 text-gray-300">
                              <tr>
                                <th className="p-3">
                                  Employee Name (Designation)
                                </th>
                                <th className="p-3">Risk Score</th>
                                <th className="p-3">Main Causes</th>
                              </tr>
                            </thead>

                            <tbody>
                              {message.data.employees.map((employee, index) => (
                                <tr
                                  key={index}
                                  className="border-t border-white/10 text-gray-300"
                                >
                                  <td className="p-3">
                                    <p className="font-medium text-white">
                                      {employee.employeeName}
                                    </p>

                                    <p className="text-gray-500 mt-1">
                                      {employee.designation}
                                    </p>
                                  </td>

                                  <td className="p-3">
                                    <span className="font-semibold text-red-400">
                                      {employee.score}/100
                                    </span>

                                    <p className="text-red-400 mt-1">
                                      {employee.riskLevel}
                                    </p>
                                  </td>

                                  <td className="p-3">
                                    {Array.isArray(employee.topFactors)
                                      ? employee.topFactors.join(", ")
                                      : typeof employee.topFactors === "string"
                                      ? employee.topFactors
                                      : employee.topFactors &&
                                        typeof employee.topFactors === "object"
                                      ? Object.keys(employee.topFactors).join(", ")
                                      : "Not available"}
                                  </td>
                                </tr>
                              ))}

                              {message.data.employees.length === 0 && (
                                <tr>
                                  <td
                                    colSpan="3"
                                    className="p-4 text-center text-gray-400"
                                  >
                                    No employees are currently classified as High Risk.
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>

                        {message.data.aiInsight && (
                          <div className="rounded-xl bg-cyan-500/10 border border-cyan-400/20 p-4">
                            <h3 className="text-sm font-semibold text-cyan-300 mb-3">
                              AI Analysis & Recommendations
                            </h3>

                            <div className="text-sm text-gray-200 leading-7 whitespace-pre-wrap">
                              {message.data.aiInsight}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : message.type === "employeeAnalysis" ? (
                      <div className="w-full space-y-4">
                        <div className="rounded-xl bg-cyan-500/10 border border-cyan-400/20 p-4">
                          <h3 className="text-lg font-semibold text-white">
                            {message.data.employee.name}
                          </h3>

                          <p className="text-sm text-gray-400 mt-1">
                            {message.data.employee.designation}
                          </p>

                          <div className="grid grid-cols-2 gap-3 mt-4">
                            <div className="rounded-lg bg-white/5 p-3">
                              <p className="text-xs text-gray-400">
                                Latest Risk Score
                              </p>

                              <p className="text-2xl font-bold text-cyan-300 mt-1">
                                {message.data.latestCheckIn.score}/100
                              </p>
                            </div>

                            <div className="rounded-lg bg-white/5 p-3">
                              <p className="text-xs text-gray-400">
                                Risk Level
                              </p>

                              <p
                                className={`text-2xl font-bold mt-1 ${
                                  message.data.latestCheckIn.riskLevel === "High"
                                    ? "text-red-400"
                                    : message.data.latestCheckIn.riskLevel === "Medium"
                                    ? "text-amber-400"
                                    : "text-green-400"
                                }`}
                              >
                                {message.data.latestCheckIn.riskLevel}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="rounded-xl border border-white/10 overflow-x-auto">
                          <h3 className="text-sm font-semibold text-white p-3 bg-white/10">
                            Check-in History
                          </h3>

                          <table className="w-full text-left text-xs">
                            <thead className="bg-white/5 text-gray-300">
                              <tr>
                                <th className="p-3">Date</th>
                                <th className="p-3">Risk Score</th>
                                <th className="p-3">Risk Level</th>
                                <th className="p-3">Main Causes</th>
                              </tr>
                            </thead>

                            <tbody>
                              {message.data.history.map((item, index) => (
                                <tr
                                  key={index}
                                  className="border-t border-white/10 text-gray-300"
                                >
                                  <td className="p-3">
                                    {new Date(item.date).toLocaleDateString()}
                                  </td>

                                  <td className="p-3 font-semibold">
                                    {item.score}/100
                                  </td>

                                  <td className="p-3">
                                    {item.riskLevel}
                                  </td>

                                  <td className="p-3">
                                    {Array.isArray(item.topFactors)
                                      ? item.topFactors.join(", ")
                                      : "Not available"}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        <div className="rounded-xl bg-cyan-500/10 border border-cyan-400/20 p-4">
                          <h3 className="text-sm font-semibold text-cyan-300 mb-3">
                            AI Analysis & HR Recommendations
                          </h3>

                          <div className="text-sm text-gray-200 leading-7 whitespace-pre-wrap">
                            {message.data.aiInsight}
                          </div>
                        </div>
                      </div>
                    ) : (
                      message.text
                    )}
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white/10 rounded-2xl rounded-bl-md px-4 py-3 flex items-center gap-2">
                    <span className="text-sm text-gray-300">
                      {elapsedTime <= 15
                        ? "Processing your request"
                        : `Still processing... ${elapsedTime}s`}
                    </span>

                    <div className="flex gap-1">
                      <span className="h-1.5 w-1.5 bg-cyan-400 rounded-full animate-bounce"></span>
                      <span className="h-1.5 w-1.5 bg-cyan-400 rounded-full animate-bounce [animation-delay:150ms]"></span>
                      <span className="h-1.5 w-1.5 bg-cyan-400 rounded-full animate-bounce [animation-delay:300ms]"></span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {isLoading && elapsedTime <= 15 && (
              <p className="text-xs text-gray-400 mt-2 text-center">
                Please wait... {15 - elapsedTime}s remaining
              </p>
            )}

            <div className="mt-4 border-t border-white/10 pt-4">
              <p className="text-xs text-gray-400 mb-3">
                Suggested actions
              </p>

              <div className="flex flex-wrap gap-2">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion.title}
                    onClick={() => setInput(suggestion.message)}
                    disabled={isLoading}
                    className="rounded-lg border border-cyan-400/20 bg-cyan-500/10 px-3 py-2 text-xs text-cyan-300 hover:bg-cyan-500/20 transition disabled:opacity-50"
                  >
                    {suggestion.title}
                  </button>
                ))}

                <button
                  onClick={handleIndividualAnalysis}
                  disabled={isLoading}
                  className="rounded-lg border border-cyan-400/20 bg-cyan-500/10 px-3 py-2 text-xs text-cyan-300 hover:bg-cyan-500/20 transition disabled:opacity-50"
                >
                  Risk Analysis of Employee
                </button>
              </div>

              <div className="flex items-center gap-2 mt-4">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleSend();
                    }
                  }}
                  placeholder="Ask about employees or burnout risk..."
                  disabled={isLoading}
                  className="min-w-0 flex-1 rounded-lg bg-white/10 border border-white/10 px-3 py-3 text-sm text-white placeholder:text-gray-500 outline-none focus:border-cyan-400/50 disabled:opacity-50"
                />

                <button
                  onClick={() => handleSend()}
                  disabled={isLoading || !input.trim()}
                  className="shrink-0 rounded-lg bg-cyan-500/20 px-4 py-3 text-sm text-cyan-300 hover:bg-cyan-500/30 transition disabled:opacity-40"
                >
                  Send
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}