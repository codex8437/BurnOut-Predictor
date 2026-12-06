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

const chatWithEmployeeAI = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        message: "Please enter a message.",
      });
    }

    const latestCheckIn = await CheckIn.findOne({
      employeeId: req.employee.id,
      companyId: req.employee.companyId,
    }).sort({ date: -1 });

    if (!latestCheckIn) {
      return res.status(404).json({
        message: "Please submit your first check-in before using the AI assistant.",
      });
    }

    const prompt = `
You are an Employee Well-being Assistant for the Burnout Predictor application.

Your role:
- Help employees understand their work-related stress and well-being.
- Explain their latest check-in using the actual scores provided below.
- Explain which parameters contribute to their risk score.
- Give practical and realistic suggestions for improving each concerning parameter.
- Answer general work-related questions using their latest check-in as context.
- Be supportive, respectful, simple, and non-judgmental.
- Never diagnose medical or mental health conditions.
- Do not invent scores or information.
- If a parameter has a low risk, explain that it is not currently a major concern.

LATEST CHECK-IN:

Overall Risk Score: ${latestCheckIn.score}/100
Risk Level: ${latestCheckIn.riskLevel}

Top Risk Factors:
${JSON.stringify(latestCheckIn.topFactors)}

Individual Parameter Risk Scores:
${JSON.stringify(latestCheckIn.individualRisks)}

Submitted Work Details:
${JSON.stringify(latestCheckIn.formData)}

Employee's Message:
${message}

Use the latest check-in information when relevant.
Explain suggestions clearly and practically.
`;

    const response = await generateWithRetry(prompt);

    res.status(200).json({
      reply: response.text,
    });
  } catch (error) {
    console.error("Employee AI Error:", error.message);

    res.status(500).json({
      message: "Unable to get an AI response right now. Please try again.",
    });
  }
};

module.exports = { chatWithEmployeeAI };