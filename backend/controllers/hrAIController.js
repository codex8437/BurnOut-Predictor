const Employee = require("../models/Employee");
const ai = require("../config/gemini");
const CheckIn = require("../models/CheckIns");

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const generateWithRetry = async (prompt) => {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: prompt,
        config: {
          temperature: 0.7,
          maxOutputTokens: 2000,
        },
      });
    } catch (error) {
      const errorText = `${error.status || ""} ${error.code || ""} ${error.message || ""}`;

      const isTemporaryError =
        error.status === 503 ||
        error.code === 503 ||
        errorText.includes("503") ||
        errorText.includes("UNAVAILABLE");

      if (!isTemporaryError || attempt === 2) {
        throw error;
      }

      await wait(1000 * Math.pow(2, attempt));

      console.log(`Gemini retry attempt ${attempt + 2}/3`);
    }
  }
};

const getLatestEmployeeCheckIns = async (req, res) => {
  try {
    const checkIns = await CheckIn.find({
      companyId: req.hr.companyId,
    })
      .populate("employeeId", "name designation")
      .sort({ date: -1 });

    const latestCheckIns = new Map();

    checkIns.forEach((checkIn) => {
      const employeeId = String(checkIn.employeeId?._id || checkIn.employeeId);

      if (!latestCheckIns.has(employeeId)) {
        latestCheckIns.set(employeeId, checkIn);
      }
    });

    const latestRecords = [...latestCheckIns.values()];

    const totalEmployees = latestRecords.length;

    const averageRiskScore =
      totalEmployees > 0
        ? Math.round(
            latestRecords.reduce(
              (total, item) => total + Number(item.score),
              0
            ) / totalEmployees
          )
        : 0;

    const highRiskEmployees = latestRecords
      .filter((item) => item.riskLevel === "High")
      .map((item) => ({
        employeeName: item.employeeName,
        designation: item.employeeId?.designation || "Not specified",
        score: item.score,
        riskLevel: item.riskLevel,
      }));

    const employees = latestRecords.map((item) => ({
      employeeName: item.employeeName,
      designation: item.employeeId?.designation || "Not specified",
      score: item.score,
      riskLevel: item.riskLevel,
      topFactors: item.topFactors || [],
    }));

    let aiInsight = "";

    if (totalEmployees > 0) {
      const prompt = `
You are an HR Well-being Intelligence Assistant for the Burnout Predictor application.

Analyse the latest employee check-in data provided below.

Your responsibilities:
- Explain the overall employee well-being situation.
- Interpret the average risk score.
- Identify patterns among employees' risk levels.
- Highlight the main recurring risk factors.
- Suggest practical actions HR can take to improve employee well-being.
- Be professional, clear, supportive, and concise.
- Use only the supplied data.
- Never invent employees, scores, risk factors, or statistics.
- Do not diagnose medical or mental health conditions.
- If the data is insufficient to identify a pattern, clearly say so.

COMPANY CHECK-IN SUMMARY:

Total Employees With Check-ins: ${totalEmployees}
Average Risk Score: ${averageRiskScore}/100

Latest Employee Check-ins:
${JSON.stringify(employees)}

High-Risk Employees:
${JSON.stringify(highRiskEmployees)}

Write the analysis in simple language with clear headings.
`;

      const response = await generateWithRetry(prompt);
      aiInsight = response.text;
    }

    res.status(200).json({
      message: "Latest employee check-ins fetched successfully.",
      totalEmployees,
      averageRiskScore,
      highRiskEmployees,
      employees,
      aiInsight,
    });
  } catch (error) {
    console.error("HR AI Check-in Error:", error);

    res.status(500).json({
      message: "Server error while fetching latest employee check-ins.",
    });
  }
};

const getHighRiskEmployees = async (req, res) => {
  try {
    const checkIns = await CheckIn.find({
      companyId: req.hr.companyId,
    })
      .populate("employeeId", "name designation")
      .sort({ date: -1 });

    const latestCheckIns = new Map();

    checkIns.forEach((checkIn) => {
      const employeeId = String(checkIn.employeeId?._id || checkIn.employeeId);

      if (!latestCheckIns.has(employeeId)) {
        latestCheckIns.set(employeeId, checkIn);
      }
    });

    const highRiskEmployees = [...latestCheckIns.values()]
      .filter((item) => item.riskLevel === "High")
      .map((item) => ({
        employeeName: item.employeeName,
        designation: item.employeeId?.designation || "Not specified",
        score: item.score,
        riskLevel: item.riskLevel,
        topFactors: item.topFactors || [],
      }));

    let aiInsight = "";

    if (highRiskEmployees.length > 0) {
      const prompt = `
You are an HR Well-being Intelligence Assistant for the Burnout Predictor application.

Analyse the following employees whose LATEST check-in is classified as High Risk.

Your responsibilities:
- Explain the overall high-risk situation.
- Identify recurring risk factors among these employees.
- Explain the possible workplace concerns indicated by the supplied data.
- Suggest practical and realistic HR interventions.
- Recommend supportive follow-ups with employees.
- Prioritize actions based on the supplied risk information.
- Use simple and professional language.
- Never invent employee information, scores, or risk factors.
- Do not diagnose medical or mental health conditions.
- Do not assume that an employee's risk score proves a particular problem.

HIGH-RISK EMPLOYEE DATA:

Total High-Risk Employees: ${highRiskEmployees.length}

${JSON.stringify(highRiskEmployees)}

Provide your analysis using these headings:

1. Overall Risk Situation
2. Major Contributing Factors
3. Common Patterns
4. Recommended HR Actions

Use only the supplied information.
`;

      const response = await generateWithRetry(prompt);
      aiInsight = response.text;
    }

    res.status(200).json({
      message: "High-risk employees fetched successfully.",
      totalHighRiskEmployees: highRiskEmployees.length,
      employees: highRiskEmployees,
      aiInsight,
    });
  } catch (error) {
    console.error("HR AI High-Risk Error:", error);

    res.status(500).json({
      message: "Server error while fetching high-risk employees.",
    });
  }
};
const analyzeEmployee = async (req, res) => {
  try {
    const { employeeName } = req.body;

    if (!employeeName || !employeeName.trim()) {
      return res.status(400).json({
        message: "Please enter an employee name.",
      });
    }

    const employees = await Employee.find({
      companyId: req.hr.companyId,
      name: {
        $regex: employeeName.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        $options: "i",
      },
    }).select("_id name designation");

    if (employees.length === 0) {
      return res.status(404).json({
        message: "No employee found with this name.",
      });
    }

    if (employees.length > 1) {
      return res.status(409).json({
        message: "Multiple employees found. Please specify the employee.",
        matches: employees.map((employee) => ({
          name: employee.name,
          designation: employee.designation || "Not specified",
        })),
      });
    }

    const employee = employees[0];

    const checkIns = await CheckIn.find({
      employeeId: employee._id,
      companyId: req.hr.companyId,
    }).sort({ date: -1 });

    if (checkIns.length === 0) {
      return res.status(404).json({
        message: "No check-in records found for this employee.",
      });
    }

    const latestCheckIn = checkIns[0];

    const history = checkIns.map((item) => ({
      date: item.date,
      score: item.score,
      riskLevel: item.riskLevel,
      topFactors: item.topFactors || [],
    }));

    const prompt = `
You are an HR Well-being Intelligence Assistant for the Burnout Predictor application.

Analyse the following employee's latest check-in and historical check-in records.

EMPLOYEE DETAILS:

Name: ${employee.name}
Designation: ${employee.designation || "Not specified"}

LATEST CHECK-IN:

Risk Score: ${latestCheckIn.score}/100
Risk Level: ${latestCheckIn.riskLevel}

Top Risk Factors:
${JSON.stringify(latestCheckIn.topFactors)}

Individual Parameter Risk Scores:
${JSON.stringify(latestCheckIn.individualRisks)}

Submitted Work Details:
${JSON.stringify(latestCheckIn.formData)}

CHECK-IN HISTORY (NEWEST FIRST):

${JSON.stringify(history)}

YOUR TASK:

1. Explain the employee's latest risk score and risk level.
2. Identify and explain the main contributing factors.
3. Explain which parameters need attention.
4. Identify any noticeable changes or patterns in the check-in history.
5. Recommend practical and supportive actions HR can take.

IMPORTANT RULES:

- Use only the information provided.
- Never invent scores, events, or employee details.
- Do not diagnose medical or mental health conditions.
- Do not make assumptions beyond the available data.
- Keep the explanation professional, supportive, and easy to understand.
- Clearly distinguish current risk from historical trends.

Use clear headings in your response.
`;

    const response = await generateWithRetry(prompt);

    res.status(200).json({
      message: "Employee analysis generated successfully.",
      employee: {
        name: employee.name,
        designation: employee.designation || "Not specified",
      },
      latestCheckIn: {
        score: latestCheckIn.score,
        riskLevel: latestCheckIn.riskLevel,
        topFactors: latestCheckIn.topFactors || [],
        individualRisks: latestCheckIn.individualRisks || {},
        formData: latestCheckIn.formData,
      },
      history,
      aiInsight: response.text,
    });
  } catch (error) {
    console.error("HR AI Employee Analysis Error:", error);

    res.status(500).json({
      message: "Unable to generate employee analysis right now.",
    });
  }
};
module.exports = {
  getLatestEmployeeCheckIns,
  getHighRiskEmployees,
  analyzeEmployee,
};