const express = require("express");
const router = express.Router();

const User = require("../models/User");
const Attendance = require("../models/Attendance");

/*GET ALL RECORDS (UNCHANGED)*/
router.get("/", async (req, res) => {
  try {
    const records = await Attendance.find()
      .populate("userId", "name")
      .sort({ date: -1 });

    res.json(records || []);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/*POST ATTENDANCE (STRICT DTR FLOW)*/
router.post("/", async (req, res) => {
  try {
    const { userId } = req.body;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    const now = new Date();
    const hours = now.getHours();

    const timeString = now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    // ================= DATE FIX (night shift safety) =================
    let dateObj = new Date(now);

    if (hours >= 0 && hours < 5) {
      dateObj.setDate(dateObj.getDate() - 1);
    }

    const date = dateObj.toISOString().split("T")[0];

    let record = await Attendance.findOne({ userId, date });

    if (!record) {
      record = new Attendance({ userId, date });
    }

    // ================= SHIFT DETECTION =================
    const isMorningShift = hours >= 5 && hours < 12;
    const isAfternoonShift = hours >= 12 && hours < 21;
    const isNightShift = hours >= 21 || hours < 5;

    // ================= LOGIC FIX =================

    // 🟢 MORNING SHIFT (5AM–11:59AM)
    if (isMorningShift) {
      if (!record.am_in) {
        record.am_in = timeString; // AM Arrival
      } else if (!record.pm_out) {
        record.pm_out = timeString; // PM Departure (FIXED)
      }
    }

    // 🟡 AFTERNOON SHIFT (12PM–9PM)
    else if (isAfternoonShift) {
      if (!record.pm_in) {
        record.pm_in = timeString; // PM Arrival
      } else if (!record.pm_out) {
        record.pm_out = timeString; // PM Departure
      }
    }

    // 🔵 NIGHT SHIFT (9PM–4:59AM NEXT DAY)
    else if (isNightShift) {
      if (!record.pm_in) {
        record.pm_in = timeString; // Night start treated as PM Arrival
      } else if (!record.am_out) {
        record.am_out = timeString; // Next day AM Departure
      }
    }

    record.updatedAt = new Date();

    await record.save();

    res.json({
      message: "Attendance recorded successfully",
      record,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;