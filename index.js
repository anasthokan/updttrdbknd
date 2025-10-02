const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");
const path = require("path");

// Import routes
const productRoutes = require("./routes/productRoutes");
// const giftRouter = require("./routes/giftRouter");
const userRouter = require("./routes/userRoutes"); // Make sure this file is named exactly `userRoute.js`
const QRPayRouter = require("./routes/QRPay");

const purchaseRoute = require("./routes/purchaseRoute");
const withdrawRoute = require("./routes/withdrawRoute");



// Import DB connection
const connectDB = require("./config/db");

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(bodyParser.json());
app.use(cors()); // Allow CORS for all origins

// Routes
app.use("/api/products", productRoutes);
// app.use("/api/giftcodes", giftRouter);
app.use("/api/users", userRouter);
app.use("/QR", QRPayRouter);

// Serve uploaded files
app.use("/uploads", express.static(path.join(__dirname, "routes/uploads")));
app.use("/QRuploads", express.static(path.join(__dirname, "QRuploads")));

app.use("/api/purchase", purchaseRoute);
app.use("/api/withdraw", withdrawRoute);

// Default health check route
app.get("/", (req, res) => {
  res.send("🚀 API is running...");
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
