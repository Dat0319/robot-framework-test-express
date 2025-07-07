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

sequelize
  .sync()
  .then(() => {
    app.listen(port, () => {
      console.log(`API running on port ${port}`);
    });
  })
  .catch((err) => console.error("Error: ", err));
