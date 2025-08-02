const Joi = require("joi");

// Validation middleware factory
const validate = (schema, property = "body") => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errorMessages = error.details.map((detail) => ({
        field: detail.path.join("."),
        message: detail.message,
      }));

      return res.status(400).json({
        error: "Validation error",
        message: "Invalid input data",
        details: errorMessages,
      });
    }

    req[property] = value;
    next();
  };
};

// Auth validation schemas
const authSchemas = {
  login: Joi.object({
    username: Joi.string().min(3).max(50).required(),
    password: Joi.string().min(6).max(255).required(),
  }),

  register: Joi.object({
    username: Joi.string().min(3).max(50).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).max(255).required(),
    firstName: Joi.string().max(50).optional(),
    lastName: Joi.string().max(50).optional(),
    phone: Joi.string().max(20).optional(),
  }),

  refreshToken: Joi.object({
    refresh_token: Joi.string().required(),
  }),
};

// Product validation schemas
const productSchemas = {
  create: Joi.object({
    name: Joi.string().min(1).max(100).required(),
    description: Joi.string().max(5000).optional(),
    price: Joi.number().min(0).precision(2).required(),
    category: Joi.string().min(1).max(50).required(),
    stock: Joi.number().integer().min(0).required(),
    sku: Joi.string().max(50).optional(),
    weight: Joi.number().min(0).precision(2).optional(),
    dimensions: Joi.object({
      length: Joi.number().min(0),
      width: Joi.number().min(0),
      height: Joi.number().min(0),
    }).optional(),
    tags: Joi.array().items(Joi.string().max(50)).optional(),
    metadata: Joi.object().optional(),
  }),

  update: Joi.object({
    name: Joi.string().min(1).max(100).optional(),
    description: Joi.string().max(5000).optional(),
    price: Joi.number().min(0).precision(2).optional(),
    category: Joi.string().min(1).max(50).optional(),
    stock: Joi.number().integer().min(0).optional(),
    sku: Joi.string().max(50).optional(),
    weight: Joi.number().min(0).precision(2).optional(),
    dimensions: Joi.object({
      length: Joi.number().min(0),
      width: Joi.number().min(0),
      height: Joi.number().min(0),
    }).optional(),
    tags: Joi.array().items(Joi.string().max(50)).optional(),
    metadata: Joi.object().optional(),
    isActive: Joi.boolean().optional(),
  }).min(1),

  search: Joi.object({
    q: Joi.string().max(100).optional(),
    category: Joi.string().max(50).optional(),
    min_price: Joi.number().min(0).optional(),
    max_price: Joi.number().min(0).optional(),
    tags: Joi.string().optional(),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    sort: Joi.string()
      .valid("name", "price", "stock", "created_at", "updated_at")
      .optional(),
    order: Joi.string().valid("asc", "desc").default("desc"),
  }),
};

// Query parameter validation schemas
const querySchemas = {
  pagination: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    sort: Joi.string().optional(),
    order: Joi.string().valid("asc", "desc").default("desc"),
  }),

  productId: Joi.object({
    id: Joi.number().integer().min(1).required(),
  }),
};

// Export validation middleware
const validateAuth = {
  login: validate(authSchemas.login),
  register: validate(authSchemas.register),
  refreshToken: validate(authSchemas.refreshToken),
};

const validateProduct = {
  create: validate(productSchemas.create),
  update: validate(productSchemas.update),
  search: validate(productSchemas.search, "query"),
};

const validateQuery = {
  pagination: validate(querySchemas.pagination, "query"),
  productId: validate(querySchemas.productId, "params"),
};

module.exports = {
  validate,
  validateAuth,
  validateProduct,
  validateQuery,
  authSchemas,
  productSchemas,
  querySchemas,
};
