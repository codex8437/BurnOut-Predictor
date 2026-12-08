require("dotenv").config();

const express = require("express");
const cors = require("cors");

const employeeAIRoutes = require("./routes/employeeAIRoutes");
const hrRoutes = require("./routes/hrRoutes");
const checkInRoutes = require("./routes/checkInRoutes");
const employeeRoutes = require("./routes/employeeRoutes");
const companyRoutes = require("./routes/companyRoutes");

const connectDB = require("./config/db");

const app = express();

const allowedOrigins = [
  "https://burn-out-predictor.vercel.app",
  "http://localhost:5173",
  "http://127.0.0.1:5173"
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);app.use(express.json());

app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

app.use("/api/employees", employeeRoutes);
app.use("/api/checkins", checkInRoutes);
app.use("/api/hr", hrRoutes);
app.use("/api/companies", companyRoutes);
app.use("/api/employee-ai", employeeAIRoutes);

app.get("/", (req, res) => {
  res.send("Burnout Predictor Backend is Running!");
});

app.use((error, req, res, next) => {
  console.error(error.message);
  res.status(500).json({ message: "Internal Server Error" });
});

if (require.main === module) {
  const PORT = process.env.PORT || 5000;

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app;