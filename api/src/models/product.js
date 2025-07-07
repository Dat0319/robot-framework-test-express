const { DataTypes } = require("sequelize");
const { sequelize } = require("./sequelize");

const Product = sequelize.define("Product", {
  name: { type: DataTypes.STRING, allowNull: false },
  price: DataTypes.DECIMAL,
});

Product.associate = (models) => {
  Product.belongsTo(models.User, { foreignKey: "user_id" });
};

module.exports = { Product };
