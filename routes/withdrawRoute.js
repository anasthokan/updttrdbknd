const express = require("express");
const router = express.Router();
const Withdraw = require("../models/Withdraw");
const User = require("../models/User");

// ✅ Withdraw Request
router.post("/", async (req, res) => {
  try {
    const { userId, amount } = req.body;

    if (!userId || !amount) {
      return res.status(400).json({ success: false, message: "Missing fields" });
    }

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    // Check withdraw limit and balance
    if (amount > user.balance) {
      return res.status(400).json({ success: false, message: "Insufficient balance" });
    }

    if (user.withdrawLimit && amount > user.withdrawLimit) {
      return res.status(400).json({ success: false, message: "Exceeds withdraw limit" });
    }

    // Deduct balance
    user.balance -= amount;
    await user.save();

    // Save withdraw request
    const withdraw = new Withdraw({ user: userId, amount });
    await withdraw.save();

    res.json({ success: true, message: "Withdraw request submitted", withdraw });
  } catch (err) {
    console.error("Withdraw Error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ✅ Get Withdraw History
router.get("/history/:userId", async (req, res) => {
  try {
    const history = await Withdraw.find({ user: req.params.userId }).sort({ createdAt: -1 });
    res.json({ success: true, history });
  } catch (err) {
    console.error("Withdraw History Error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});


// ✅ Save Bank Details (only once or update if needed)
router.post("/bank-details", async (req, res) => {
  try {
    const { userId, holderName, accountNumber, ifscCode, bankName, upiId } = req.body;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    user.bankDetails = { holderName, accountNumber, ifscCode, bankName, upiId };
    await user.save();

    res.json({ success: true, message: "Bank details saved successfully", bankDetails: user.bankDetails });
  } catch (err) {
    console.error("Bank Details Error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ✅ Withdraw Request
router.post("/", async (req, res) => {
  try {
    const { userId, amount } = req.body;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    // Bank details check
    if (!user.bankDetails || !user.bankDetails.accountNumber) {
      return res.status(400).json({ success: false, message: "Bank details not provided" });
    }

    // Balance & limit check
    if (amount > user.balance) {
      return res.status(400).json({ success: false, message: "Insufficient balance" });
    }
    if (amount > user.withdrawLimit) {
      return res.status(400).json({ success: false, message: "Exceeds withdraw limit" });
    }

    // Deduct balance & save withdraw request
    user.balance -= amount;
    await user.save();

    const withdraw = new Withdraw({ user: userId, amount });
    await withdraw.save();

    res.json({ success: true, message: "Withdraw request submitted", withdraw });
  } catch (err) {
    console.error("Withdraw Error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

router.get("/history/:userId", async (req, res) => {
  try {
    const history = await Withdraw.find({ user: req.params.userId }).sort({ createdAt: -1 });
    res.json({ success: true, history });
  } catch (err) {
    console.error("Withdraw History Error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});


module.exports = router;
