const express = require("express");
const UserRouter = express.Router();
const User = require("../models/user");

// Generate referral code
const generateReferralCode = () =>
  Math.random().toString(36).substr(2, 6).toUpperCase();

// Register user
UserRouter.post("/register", async (req, res) => {
  try {
    const { phone, password, refCode } = req.body;

    const existingUser = await User.findOne({ phone });
    if (existingUser) {
      return res.status(400).json({ success: false, message: "User already exists" });
    }

    const referralCode = generateReferralCode();
    const newUser = new User({ phone, password, referralCode, stage: 0 });

    // Save user first (so it gets _id)
    await newUser.save();

    // If referred by someone
    if (refCode) {
      const referrer = await User.findOne({ referralCode: refCode });
      if (referrer) {
        newUser.stage = 1;
        newUser.referredBy = referrer._id;

        referrer.referrals.push({
          stage: 1,
          person: newUser._id,
          totalRecharge: 0,
          totalCommission: 0,
          commissionRate: 0,
          ids: [{ phone: newUser.phone }],
        });

        await Promise.all([referrer.save(), newUser.save()]);
      }
    }

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      user: newUser
    });
  } catch (err) {
    console.error("Registration Error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get all users
UserRouter.get("/", async (req, res) => {
  try {
    const users = await User.find().populate("referredBy", "phone");
    res.status(200).json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Direct team (Stage 1)
UserRouter.get("/:userId/direct-team", async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).populate("referrals.person", "phone");
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    const directTeam = user.referrals
      .filter(r => r.stage === 1)
      .map(r => ({
        phone: r.person?.phone || "-",
        stage: r.stage,
        totalCommission: r.totalCommission || 0,
      }));

    res.status(200).json({ success: true, team: directTeam });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Indirect team (Stage 2 & 3)
UserRouter.get("/:userId/indirect-team", async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).populate("referrals.person", "phone");
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    const indirectTeam = user.referrals
      .filter(r => r.stage === 2 || r.stage === 3)
      .map(r => ({
        phone: r.person?.phone || "-",
        stage: r.stage,
        totalCommission: r.totalCommission || 0,
      }));

    res.status(200).json({ success: true, team: indirectTeam });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get Withdraw Limit
UserRouter.get("/:userId/withdraw-limit", async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    res.status(200).json({
      success: true,
      withdrawLimit: user.withdrawLimit,
      balance: user.balance,
    });
  } catch (err) {
    console.error("Withdraw Limit Error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// Update Withdraw Limit (Admin / Testing)
UserRouter.put("/:userId/withdraw-limit", async (req, res) => {
  try {
    const { limit } = req.body;
    if (!limit) return res.status(400).json({ success: false, message: "Limit is required" });

    const user = await User.findByIdAndUpdate(
      req.params.userId,
      { withdrawLimit: limit },
      { new: true }
    );

    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    res.status(200).json({
      success: true,
      message: "Withdraw limit updated",
      withdrawLimit: user.withdrawLimit,
    });
  } catch (err) {
    console.error("Update Withdraw Limit Error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});


module.exports = UserRouter;
