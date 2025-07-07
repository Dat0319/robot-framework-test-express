const { DataTypes } = require("sequelize");
const { sequelize } = require("./sequelize");

const User = sequelize.define("User", {
  email: { type: DataTypes.STRING, unique: true, allowNull: false },
  password: { type: DataTypes.STRING, allowNull: false },
});

User.associate = (models) => {
  User.hasMany(models.Product, { foreignKey: "user_id" });
};

module.exports = { User };
