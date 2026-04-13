const express = require("express");
const router = express.Router();

const puppeteer = require("puppeteer");
const fs = require("fs");
const path = require("path");

const Attendance = require("../models/Attendance");
const User = require("../models/User");

router.post("/generate", async (req, res) => {
  try {
    console.log("🔥 DTR ROUTE HIT");

    const { userId, month, year } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const records = await Attendance.find({
      userId,
      date: { $regex: `${year}-${String(month).padStart(2, "0")}` },
    });

    // ================= MAP RECORDS =================
    const recordMap = {};

    records.forEach((r) => {
      const day = parseInt(r.date.split("-")[2]);

      recordMap[day] = {
        am_in: r.am_in || "",
        am_out: r.am_out || "",
        pm_in: r.pm_in || "",
        pm_out: r.pm_out || "",
      };
    });

    // ================= GENERATE ROWS =================
    let rows = "";

    for (let i = 1; i <= 31; i++) {
      const r = recordMap[i] || {};

      rows += `
        <tr>
          <td>${i}</td>
          <td>${r.am_in || ""}</td>
          <td>${r.am_out || ""}</td>
          <td>${r.pm_in || ""}</td>
          <td>${r.pm_out || ""}</td>
        </tr>
      `;
    }

    // ================= LOAD TEMPLATE =================
    const htmlPath = path.resolve("templates/dtr_template.html");

    if (!fs.existsSync(htmlPath)) {
      return res.status(500).json({ error: "Template not found" });
    }

    let html = fs.readFileSync(htmlPath, "utf-8");

    html = html
      .replace("{{name}}", user.name)
      .replace("{{month}}", `${month}/${year}`)
      .replace("{{rows}}", rows);

    // ================= GENERATE PDF =================
    const browser = await puppeteer.launch({
      headless: "new", // safer for newer versions
    });

    const page = await browser.newPage();

    await page.setContent(html, { waitUntil: "networkidle0" });

    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
    });

    await browser.close();

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", "attachment; filename=DTR.pdf");
    res.send(pdfBuffer);

  } catch (err) {
    console.error("❌ DTR ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;