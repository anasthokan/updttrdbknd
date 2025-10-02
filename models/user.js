const mongoose = require("mongoose");

const referralStageSchema = new mongoose.Schema({
  stage: { type: Number, required: true },
  person: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  totalRecharge: { type: Number, default: 0 },
  totalCommission: { type: Number, default: 0 },
  commissionRate: { type: Number, default: 0 },
  ids: [{ phone: String }],
});

const userSchema = new mongoose.Schema({
  phone: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  referralCode: { type: String, required: true, unique: true },
  stage: { type: Number, default: 0 },
  referredBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  referrals: [referralStageSchema],
  totalBuy: { type: Number, default: 0 },
  balance: { type: Number, default: 0 },
  // ✅ New field for bank details
  bankDetails: {
    holderName: { type: String },
    accountNumber: { type: String },
    ifscCode: { type: String },
    bankName: { type: String },
    upiId: { type: String }
  },
  createdAt: { type: Date, default: Date.now },
});


  

module.exports = mongoose.models.User || mongoose.model("User", userSchema);
