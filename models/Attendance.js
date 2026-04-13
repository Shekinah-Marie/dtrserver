const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  date: String,

  am_in: String,
  am_out: String,
  pm_in: String,
  pm_out: String,

  // optional timestamp audit (safe add)
  updatedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Attendance", attendanceSchema);