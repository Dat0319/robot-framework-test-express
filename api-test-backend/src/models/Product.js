const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const Product = sequelize.define(
    "Product",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
        validate: {
          notEmpty: true,
          len: [1, 100],
        },
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: {
          min: 0,
          isDecimal: true,
        },
      },
      category: {
        type: DataTypes.STRING(50),
        allowNull: false,
        validate: {
          notEmpty: true,
          len: [1, 50],
        },
      },
      stock: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: {
          min: 0,
          isInt: true,
        },
      },
      sku: {
        type: DataTypes.STRING(50),
        allowNull: true,
        unique: true,
      },
      weight: {
        type: DataTypes.DECIMAL(8, 2),
        allowNull: true,
        validate: {
          min: 0,
        },
      },
      dimensions: {
        type: DataTypes.JSONB,
        allowNull: true,
        validate: {
          isValidDimensions(value) {
            if (value && typeof value === "object") {
              const { length, width, height } = value;
              if (length && (isNaN(length) || length <= 0)) {
                throw new Error("Length must be a positive number");
              }
              if (width && (isNaN(width) || width <= 0)) {
                throw new Error("Width must be a positive number");
              }
              if (height && (isNaN(height) || height <= 0)) {
                throw new Error("Height must be a positive number");
              }
            }
          },
        },
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        field: "is_active",
      },
      tags: {
        type: DataTypes.ARRAY(DataTypes.STRING),
        allowNull: true,
        defaultValue: [],
      },
      metadata: {
        type: DataTypes.JSONB,
        allowNull: true,
        defaultValue: {},
      },
    },
    {
      tableName: "products",
      timestamps: true,
      underscored: true,
      indexes: [
        {
          fields: ["category"],
        },
        {
          fields: ["price"],
        },
        {
          fields: ["stock"],
        },
        {
          fields: ["is_active"],
        },
        {
          fields: ["name"],
          using: "gin",
          operator: "gin_trgm_ops",
        },
        {
          unique: true,
          fields: ["sku"],
          where: {
            sku: {
              [sequelize.Sequelize.Op.ne]: null,
            },
          },
        },
      ],
      hooks: {
        beforeValidate: (product) => {
          // Auto-generate SKU if not provided
          if (!product.sku && product.name) {
            const timestamp = Date.now();
            const nameSlug = product.name
              .toLowerCase()
              .replace(/[^a-z0-9]/g, "-")
              .replace(/-+/g, "-")
              .substr(0, 20);
            product.sku = `${nameSlug}-${timestamp}`;
          }
        },
      },
    }
  );

  // Instance methods
  Product.prototype.updateStock = function (quantity) {
    this.stock = Math.max(0, this.stock + quantity);
    return this.save();
  };

  Product.prototype.isInStock = function (quantity = 1) {
    return this.stock >= quantity;
  };

  // Class methods
  Product.searchByName = function (query, options = {}) {
    return this.findAll({
      where: {
        name: {
          [sequelize.Sequelize.Op.iLike]: `%${query}%`,
        },
        isActive: true,
      },
      ...options,
    });
  };

  Product.findByCategory = function (category, options = {}) {
    return this.findAll({
      where: {
        category: {
          [sequelize.Sequelize.Op.iLike]: `%${category}%`,
        },
        isActive: true,
      },
      ...options,
    });
  };

  Product.findByPriceRange = function (minPrice, maxPrice, options = {}) {
    return this.findAll({
      where: {
        price: {
          [sequelize.Sequelize.Op.between]: [minPrice, maxPrice],
        },
        isActive: true,
      },
      ...options,
    });
  };

  Product.associate = function (models) {
    // Define associations here if needed
    // Product.belongsTo(models.User, { foreignKey: 'created_by', as: 'creator' });
  };

  return Product;
};
