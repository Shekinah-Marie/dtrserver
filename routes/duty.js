const express = require("express");
const router = express.Router();
const Attendance = require("../models/Attendance");

// GET current duty records
router.get("/current", async (req, res) => {
  try {
    const records = await Attendance.find({})
      .populate("userId", "name");

    const enriched = records.map((d) => {
      const logs = [
        d.am_in,
        d.am_out,
        d.pm_in,
        d.pm_out,
      ].filter(Boolean).length;

      const isOffDuty = logs >= 2;

      return {
        ...d.toObject(),
        logs,
        isOffDuty,
        isOnDuty: !isOffDuty,
      };
    });

    res.json(enriched);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;