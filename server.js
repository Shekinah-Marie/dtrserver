const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// Import routes
const authRoutes = require("./routes/auth");
const dutyRoutes = require("./routes/duty");
const userRoutes = require("./routes/users");
const attendanceRoutes = require("./routes/attendance");
const dtrRoutes = require("./routes/dtr");

// Register routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/duty", dutyRoutes);
app.use("/api/dtr", dtrRoutes);

// Test route
app.get("/", (req, res) => {
  res.send("API is running");
});

// Debug route
app.get("/api/test", (req, res) => {
  res.json({ message: "API working fine" });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Start server (only for local dev)
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});