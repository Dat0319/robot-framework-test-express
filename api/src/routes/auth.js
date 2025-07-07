const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { User } = require("../models");
const { loginUserSchema } = require("../validation/auth");

router.post("/register", async (req, res) => {
  try {
    const { error } = loginUserSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: "Invalid request body", ...error });
    }

    const hashed = await bcrypt.hash(req.body.password, 10);
    const user = await User.create({ email: req.body.email, password: hashed });
    res.status(201).json({ id: user.id });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { error } = loginUserSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: "Invalid request body", ...error });
    }

    const user = await User.findOne({ where: { email: req.body.email } });

    if (!user || !(await bcrypt.compare(req.body.password, user.password))) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET);
    res.json({ token });
  } catch (error) {
    res.status(400).json({ error: err.message });
  }
});

router.get("/health-check", async (req, res) => {
  res.json("users health check");
});

module.exports = router;
