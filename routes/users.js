const express = require("express");
const router = express.Router();
const User = require("../models/User");
const jwt = require("jsonwebtoken");

// =====================
// Middleware (optional)
// =====================
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) return res.status(403).json({ message: "No token" });

  try {
    const decoded = jwt.verify(token, "SECRET_KEY");
    req.admin = decoded;
    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid token" });
  }
};

// =====================
// Helper: Euclidean Distance
// =====================
const faceDistance = (a, b) => {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    const diff = a[i] - b[i];
    sum += diff * diff;
  }
  return Math.sqrt(sum);
};

// =====================
// GET USERS
// =====================
router.get("/", async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// =====================
// FACE ENROLLMENT (DEBUG VERSION)
// =====================
router.post("/enroll", async (req, res) => {
  try {
    const { name, descriptor } = req.body;

    if (!name || !descriptor) {
      return res.status(400).json({
        message: "Name and descriptor required",
      });
    }

    const users = await User.find();

    let closestMatch = {
      name: null,
      distance: Infinity,
    };

    for (let user of users) {
      if (
        user.faceDescriptor &&
        user.faceDescriptor.length === descriptor.length
      ) {
        const dist = faceDistance(descriptor, user.faceDescriptor);

        console.log(`🔍 Comparing with ${user.name} → distance: ${dist}`);

        // Track closest match
        if (dist < closestMatch.distance) {
          closestMatch = {
            name: user.name,
            distance: dist,
          };
        }

        // Threshold check
        if (dist < 0.5) {
          return res.status(400).json({
            message: "Face already registered",
            debug: {
              matchedWith: user.name,
              distance: dist,
              threshold: 0.5,
            },
          });
        }
      }
    }

    const newUser = new User({
      name,
      faceDescriptor: descriptor,
    });

    await newUser.save();

    res.json({
      message: "User enrolled successfully",
      debug: {
        closestMatch,
      },
    });

  } catch (err) {
    console.error("Enrollment error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;