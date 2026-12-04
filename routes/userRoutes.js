const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const router = express.Router();

// POST /api/users/register
router.post("/register", async (req, res) => {
  try {
    const { fullName, email, phone, password, dateOfBirth, gender, country, acceptedTerms } = req.body;

    if (!fullName || !email || !phone || !password || !dateOfBirth || !gender || !country) {
      return res.status(400).json({ message: "Please fill in all fields" });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters" });
    }
    if (!acceptedTerms) {
      return res.status(400).json({ message: "Please accept the terms to continue" });
    }

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(409).json({ message: "This email is already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      fullName, email, phone, password: hashedPassword,
      dateOfBirth, gender, country, acceptedTerms,
    });

    res.status(201).json({
      message: "Registration successful",
      user: { id: user._id, fullName: user.fullName, email: user.email },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Something went wrong on the server" });
  }
});

// GET /api/users  (handy for checking your data, passwords are hidden)
router.get("/", async (req, res) => {
  const users = await User.find().select("-password").sort({ createdAt: -1 });
  res.json(users);
});

module.exports = router;
