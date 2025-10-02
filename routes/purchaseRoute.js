const express = require("express");
const router = express.Router();
const Purchase = require("../models/Purchase");

// ✅ User purchase
router.post("/", async (req, res) => {
  try {
    const { userId, productId, amount } = req.body;
    if (!userId || !productId || !amount) {
      return res.status(400).json({ success: false, message: "Missing fields" });
    }

    const newPurchase = new Purchase({ user: userId, productId, amount });
    await newPurchase.save();

    res.json({ success: true, message: "Purchase successful", purchase: newPurchase });
  } catch (err) {
    console.error("Purchase Error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ✅ Purchase History
router.get("/history/:userId", async (req, res) => {
  try {
    const purchases = await Purchase.find({ user: req.params.userId }).sort({ createdAt: -1 });
    res.json({ success: true, history: purchases });
  } catch (err) {
    console.error("Purchase History Error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});


// ✅ User makes a purchase
router.post("/", async (req, res) => {
  try {
    const { userId, productId, amount } = req.body;

    if (!userId || !productId || !amount) {
      return res.status(400).json({ success: false, message: "Missing fields" });
    }

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    // Create purchase record
    const newPurchase = new Purchase({ user: userId, productId, amount });
    await newPurchase.save();

    // Update user totalBuy & balance
    user.totalBuy += amount;
    user.balance += amount;   // ✅ balance भी update करो
    await user.save();

    res.json({
      success: true,
      message: "Purchase successful",
      purchase: newPurchase,
      balance: user.balance
    });
  } catch (err) {
    console.error("Purchase Error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});


module.exports = router;
