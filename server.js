const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose
  .connect(
    "mongodb+srv://rusettemaranan_db_user:jZUVCdl7RwYUpWrs@cluster0.tmn3bsm.mongodb.net/attendanceDB?retryWrites=true&w=majority&appName=Cluster0"
  )
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log("MongoDB Error:", err));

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

// ✅ Debug route to confirm server is alive
app.get("/api/test", (req, res) => {
  res.json({ message: "API working fine" });
});

// 404 handler (IMPORTANT for debugging)
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Start server
const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});