const { Sequelize } = require("sequelize");
const config = require("../config/database");

const env = process.env.NODE_ENV || "development";
const dbConfig = config[env];

// Initialize Sequelize
const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    port: dbConfig.port,
    dialect: dbConfig.dialect,
    logging: dbConfig.logging,
    ssl: dbConfig.ssl,
    dialectOptions: dbConfig.dialectOptions,
    pool: dbConfig.pool,
    define: {
      freezeTableName: true,
      timestamps: true,
      underscored: true,
    },
  }
);

// Import models
const User = require("./User")(sequelize);
const Product = require("./Product")(sequelize);

// Setup associations
const models = {
  User,
  Product,
  sequelize,
  Sequelize,
};

// Call associate methods if they exist
Object.keys(models).forEach((modelName) => {
  if (models[modelName].associate) {
    models[modelName].associate(models);
  }
});

module.exports = models;
