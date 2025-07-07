// api/index.js
const express = require("express");
const serverless = require("serverless-http");
const bodyParser = require("body-parser");
const morgan = require("morgan");
const authRoutes = require("./routes/auth");
const productRoutes = require("./routes/products");
const { sequelize } = require("./models");

const app = express();
const port = 8081;

app.use(bodyParser.json());
app.use(morgan("dev"));

app.get("/", (req, res) => res.json("API not found"));
app.use("/auth", authRoutes);
app.use("/products", productRoutes);

app.get("/health-check", (req, res) => {
  res.json("API health check");
});

// Ensure Sequelize is synced before handling requests
let isDbReady = false;

app.use(async (req, res, next) => {
  if (!isDbReady) {
    try {
      await sequelize.sync();
      isDbReady = true;
    } catch (err) {
      return res
        .status(500)
        .json({ error: "DB connection failed", detail: err.message });
    }
  }
  next();
});

module.exports = serverless(app); // ✅ Required for Vercel
