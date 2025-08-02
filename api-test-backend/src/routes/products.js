const express = require("express");
const productController = require("../controllers/productController");
const { authenticateToken } = require("../middleware/auth");
const { validateProduct, validateQuery } = require("../middleware/validation");

const router = express.Router();

// All product routes require authentication
router.use(authenticateToken);

// GET /api/v1/products
router.get("/", validateQuery.pagination, productController.getAllProducts);

// GET /api/v1/products/search
router.get("/search", validateProduct.search, productController.searchProducts);

// GET /api/v1/products/categories
router.get("/categories", productController.getCategories);

// POST /api/v1/products/export
router.post("/export", productController.exportProducts);

// GET /api/v1/products/:id
router.get("/:id", validateQuery.productId, productController.getProductById);

// POST /api/v1/products
router.post("/", validateProduct.create, productController.createProduct);

// PUT /api/v1/products/:id
router.put(
  "/:id",
  validateQuery.productId,
  validateProduct.update,
  productController.updateProduct
);

// DELETE /api/v1/products/:id
router.delete("/:id", validateQuery.productId, productController.deleteProduct);

module.exports = router;
