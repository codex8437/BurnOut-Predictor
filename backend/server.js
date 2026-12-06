require("dotenv").config();
const employeeAIRoutes = require("./routes/employeeAIRoutes");
const hrRoutes = require("./routes/hrRoutes");
const checkInRoutes = require("./routes/checkInRoutes");
const employeeRoutes = require("./routes/employeeRoutes");
const companyRoutes = require("./routes/companyRoutes");
const express = require("express");
const cors = require("cors");


const connectDB = require("./config/db");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/employees", employeeRoutes);
app.use("/api/checkins", checkInRoutes);
app.use("/api/hr", hrRoutes);
app.use("/api/companies", companyRoutes);
app.use("/api/employee-ai", employeeAIRoutes);

app.get("/", (req, res) => {
  res.send("Burnout Predictor Backend is Running!");
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();