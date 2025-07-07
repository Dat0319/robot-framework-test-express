const { User } = require("./user");
const { Product } = require("./product");
const { sequelize } = require("./sequelize");

module.exports = {
  User,
  Product,
  sequelize,
};
