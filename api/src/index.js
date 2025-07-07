const express = require("express");
const bodyParser = require("body-parser");
const authRoutes = require("./routes/auth");
const productRoutes = require("./routes/products");
const { sequelize } = require("./models");

const port = 8081;
const app = express();
const morgan = require("morgan");

app.get("/", (req, res) => {
  res.json("API not found");
});

app.use(bodyParser.json());
app.use(morgan("dev"));

app.use((req, res, next) => {
  console.log(
    `Request Method: ${req.method} Endpoint: ${
      req.url
    } Parameters: ${JSON.stringify(req.params)} Query: ${JSON.stringify(
      req.query
    )} Body: ${JSON.stringify(req.body)}`
  );
  next();
});

app.use("/auth", authRoutes);
app.use("/products", productRoutes);

app.get("/health-check", (req, res) => {
  res.json("API health check");
});

// Start server
sequelize
  .sync()
  .then(() => {
    app.listen(port, () => {
      console.log(`API running on port ${port}`);
    });
  })
  .catch((err) => console.error("Error: ", err));
