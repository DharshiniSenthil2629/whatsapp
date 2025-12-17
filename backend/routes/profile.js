const express = require("express");
const router = express.Router();
const User = require("../models/User");

// Get user profile
router.get("/:phone", async (req, res) => {
  try {
    const user = await User.findOne({ phone: req.params.phone }, "-password");
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json(user);
  } catch (err) {
    console.error("Get profile error:", err);
    res.status(500).json({ error: "Failed to fetch profile" });
  }
});

// Update user profile
router.put("/:phone", async (req, res) => {
  try {
    const { status, profilePicture } = req.body;
    const updates = {};

    if (status !== undefined) updates.status = status;
    if (profilePicture !== undefined) updates.profilePicture = profilePicture;

    const user = await User.findOneAndUpdate(
      { phone: req.params.phone },
      updates,
      { new: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ message: "Profile updated", user });
  } catch (err) {
    console.error("Update profile error:", err);
    res.status(500).json({ error: "Failed to update profile" });
  }
});

// Update last seen
router.put("/:phone/lastSeen", async (req, res) => {
  try {
    await User.findOneAndUpdate(
      { phone: req.params.phone },
      { lastSeen: new Date() },
      { new: true }
    );
    res.json({ message: "Last seen updated" });
  } catch (err) {
    console.error("Update last seen error:", err);
    res.status(500).json({ error: "Failed to update last seen" });
  }
});

module.exports = router;
