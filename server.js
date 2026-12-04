require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const userRoutes = require("./routes/userRoutes");

const app = express();

// Allow requests from your frontend
const origins = process.env.FRONTEND_URL ? process.env.FRONTEND_URL.split(",") : "*";
app.use(cors({ origin: origins }));
app.use(express.json());

// Connect to MongoDB Atlas (reuses the connection on Vercel)
let isConnected = false;
async function connectDB() {
  if (isConnected) return;
  await mongoose.connect(process.env.MONGODB_URI, { dbName: "registrationDB" });
  isConnected = true;
  console.log("MongoDB connected");
}

app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database connection failed" });
  }
});

app.get("/", (req, res) => res.json({ message: "Registration API is running" }));
app.use("/api/users", userRoutes);

// Run a normal server locally; Vercel uses the exported app instead
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
}

module.exports = app;
