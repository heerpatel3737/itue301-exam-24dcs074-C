require("dotenv").config();
const cors = require("cors");
const express = require("express");
const connectDB = require("./config/db");
const requestLogger = require("./middleware/requestLogger");
const { notFound, errorHandler } = require("./middleware/errorHandler");
const registerReminderListener = require("./listeners/reminderListener");

const authRoutes = require("./routes/authRoutes");
const doctorRoutes = require("./routes/doctorRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");

const app = express();

app.use(cors({ exposedHeaders: ["X-Cache"] }));
app.use(express.json());
app.use(requestLogger);

app.get("/api/v1/health", (_req, res) => {
  res.status(200).json({ success: true, message: "MediSlot API is running." });
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/doctors", doctorRoutes);
app.use("/api/v1/appointments", appointmentRoutes);

app.use(notFound);
app.use(errorHandler);

registerReminderListener();

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`MediSlot backend running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error(`Failed to start server: ${err.message}`);
    process.exit(1);
  }
};

startServer();
