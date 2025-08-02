const { Product } = require("../models");
const { Op } = require("sequelize");

class ProductController {
  // GET /api/v1/products
  async getAllProducts(req, res) {
    try {
      const { page = 1, limit = 10, sort = "id", order = "desc" } = req.query;

      const offset = (page - 1) * limit;
      const orderBy = [[sort, order.toUpperCase()]];

      const { rows: products, count: total } = await Product.findAndCountAll({
        where: { isActive: true },
        order: orderBy,
        limit: parseInt(limit),
        offset: parseInt(offset),
      });

      const totalPages = Math.ceil(total / limit);

      res.json({
        data: products,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages,
          hasNext: page < totalPages,
          hasPrev: page > 1,
        },
      });
    } catch (error) {
      console.error("Get all products error:", error);
      res.status(500).json({
        error: "Internal server error",
        message: "An error occurred while fetching products",
      });
    }
  }

  // GET /api/v1/products/:id
  async getProductById(req, res) {
    try {
      const { id } = req.params;

      const product = await Product.findOne({
        where: {
          id,
          isActive: true,
        },
      });

      if (!product) {
        return res.status(404).json({
          error: "Product not found",
          message: `Product with ID ${id} not found`,
        });
      }

      res.json(product);
    } catch (error) {
      console.error("Get product by ID error:", error);
      res.status(500).json({
        error: "Internal server error",
        message: "An error occurred while fetching the product",
      });
    }
  }

  // POST /api/v1/products
  async createProduct(req, res) {
    try {
      const productData = req.body;

      const product = await Product.create(productData);

      res.status(201).json(product);
    } catch (error) {
      console.error("Create product error:", error);

      if (error.name === "SequelizeValidationError") {
        return res.status(400).json({
          error: "Validation error",
          message: "Invalid product data",
          details: error.errors.map((err) => ({
            field: err.path,
            message: err.message,
          })),
        });
      }

      if (error.name === "SequelizeUniqueConstraintError") {
        return res.status(409).json({
          error: "Duplicate product",
          message: "Product with this SKU already exists",
        });
      }

      res.status(500).json({
        error: "Internal server error",
        message: "An error occurred while creating the product",
      });
    }
  }

  // PUT /api/v1/products/:id
  async updateProduct(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const product = await Product.findOne({
        where: {
          id,
          isActive: true,
        },
      });

      if (!product) {
        return res.status(404).json({
          error: "Product not found",
          message: `Product with ID ${id} not found`,
        });
      }

      const updatedProduct = await product.update(updateData);

      res.json(updatedProduct);
    } catch (error) {
      console.error("Update product error:", error);

      if (error.name === "SequelizeValidationError") {
        return res.status(400).json({
          error: "Validation error",
          message: "Invalid product data",
          details: error.errors.map((err) => ({
            field: err.path,
            message: err.message,
          })),
        });
      }

      if (error.name === "SequelizeUniqueConstraintError") {
        return res.status(409).json({
          error: "Duplicate product",
          message: "Product with this SKU already exists",
        });
      }

      res.status(500).json({
        error: "Internal server error",
        message: "An error occurred while updating the product",
      });
    }
  }

  // DELETE /api/v1/products/:id
  async deleteProduct(req, res) {
    try {
      const { id } = req.params;

      const product = await Product.findOne({
        where: {
          id,
          isActive: true,
        },
      });

      if (!product) {
        return res.status(404).json({
          error: "Product not found",
          message: `Product with ID ${id} not found`,
        });
      }

      // Soft delete by setting isActive to false
      await product.update({ isActive: false });

      res.status(204).send();
    } catch (error) {
      console.error("Delete product error:", error);
      res.status(500).json({
        error: "Internal server error",
        message: "An error occurred while deleting the product",
      });
    }
  }

  // GET /api/v1/products/search
  async searchProducts(req, res) {
    try {
      const {
        q = "",
        category = "",
        min_price = 0,
        max_price = Number.MAX_SAFE_INTEGER,
        tags = "",
        page = 1,
        limit = 10,
        sort = "id",
        order = "desc",
      } = req.query;

      const offset = (page - 1) * limit;
      const orderBy = [[sort, order.toUpperCase()]];

      // Build where clause
      const whereClause = {
        isActive: true,
      };

      // Search by name
      if (q) {
        whereClause.name = {
          [Op.iLike]: `%${q}%`,
        };
      }

      // Filter by category
      if (category) {
        whereClause.category = {
          [Op.iLike]: `%${category}%`,
        };
      }

      // Filter by price range
      if (min_price > 0 || max_price < Number.MAX_SAFE_INTEGER) {
        whereClause.price = {
          [Op.between]: [parseFloat(min_price), parseFloat(max_price)],
        };
      }

      // Filter by tags
      if (tags) {
        const tagArray = tags.split(",").map((tag) => tag.trim());
        whereClause.tags = {
          [Op.overlap]: tagArray,
        };
      }

      const { rows: products, count: total } = await Product.findAndCountAll({
        where: whereClause,
        order: orderBy,
        limit: parseInt(limit),
        offset: parseInt(offset),
      });

      const totalPages = Math.ceil(total / limit);

      res.json({
        data: products,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages,
          hasNext: page < totalPages,
          hasPrev: page > 1,
        },
        filters: {
          query: q,
          category,
          min_price: parseFloat(min_price),
          max_price:
            max_price === Number.MAX_SAFE_INTEGER
              ? null
              : parseFloat(max_price),
          tags: tags ? tags.split(",").map((tag) => tag.trim()) : [],
        },
      });
    } catch (error) {
      console.error("Search products error:", error);
      res.status(500).json({
        error: "Internal server error",
        message: "An error occurred while searching products",
      });
    }
  }

  // POST /api/v1/products/export
  async exportProducts(req, res) {
    try {
      const { filter = "", name = "" } = req.body;
      const userId = req.userId;

      // Return export job ID immediately (async processing)
      const exportId = `export_${Date.now()}_${Math.random()
        .toString(36)
        .substr(2, 9)}`;

      // Trigger async export processing
      setImmediate(() => {
        this.processExport(exportId, filter, name, userId);
      });

      res.status(202).json({
        message: "Export started",
        export_id: exportId,
        status: "processing",
      });
    } catch (error) {
      console.error("Export products error:", error);
      res.status(500).json({
        error: "Internal server error",
        message: "An error occurred while starting the export",
      });
    }
  }

  // Process export asynchronously
  async processExport(exportId, filter, name, userId) {
    try {
      console.log(`Processing export ${exportId} for user ${userId}`);

      // Build where clause based on filter
      const whereClause = { isActive: true };

      if (filter) {
        // Parse filter string (e.g., "category:Electronics")
        const [filterKey, filterValue] = filter.split(":");
        if (filterKey && filterValue) {
          if (filterKey === "category") {
            whereClause.category = {
              [Op.iLike]: `%${filterValue}%`,
            };
          }
        }
      }

      // Fetch products in batches
      const batchSize = parseInt(process.env.EXPORT_BATCH_SIZE) || 1000;
      let offset = 0;
      let hasMore = true;
      const allProducts = [];

      while (hasMore) {
        const products = await Product.findAll({
          where: whereClause,
          order: [["id", "DESC"]],
          limit: batchSize,
          offset,
        });

        if (products.length === 0) {
          hasMore = false;
        } else {
          allProducts.push(...products);
          offset += batchSize;

          // If we got fewer products than batch size, we're done
          if (products.length < batchSize) {
            hasMore = false;
          }
        }
      }

      if (allProducts.length === 0) {
        // Send failure email
        await this.sendExportEmail(
          userId,
          null,
          "No products found for export",
          true
        );
        return;
      }

      // Generate file
      const fileName = this.generateExportFile(allProducts, exportId);

      // Upload to S3 or similar storage
      const downloadLink = await this.uploadExportFile(fileName);

      // Send success email
      await this.sendExportEmail(
        userId,
        downloadLink,
        `Export completed: ${allProducts.length} products`,
        false
      );

      console.log(`Export ${exportId} completed successfully`);
    } catch (error) {
      console.error(`Export ${exportId} failed:`, error);

      // Send failure email
      await this.sendExportEmail(userId, null, error.message, true);
    }
  }

  generateExportFile(products, exportId) {
    // Simulate file generation
    const fileName = `product_export_${exportId}.xlsx`;
    const filePath = `${process.env.EXPORT_PATH || "./exports"}/${fileName}`;

    // In a real implementation, you would use a library like xlsx to generate the Excel file
    console.log(
      `Generated export file: ${filePath} with ${products.length} products`
    );

    return fileName;
  }

  async uploadExportFile(fileName) {
    // Simulate file upload to S3 or similar service
    const baseUrl =
      process.env.AWS_S3_BASE_URL || "https://your-bucket.s3.amazonaws.com";
    const downloadLink = `${baseUrl}/exports/${fileName}`;

    console.log(`Uploaded file to: ${downloadLink}`);

    return downloadLink;
  }

  async sendExportEmail(userId, downloadLink, message, isError = false) {
    // Import email service
    const emailService = require("../services/emailService");

    try {
      if (isError) {
        await emailService.sendExportFailureEmail(userId, message);
      } else {
        await emailService.sendExportSuccessEmail(userId, downloadLink);
      }
    } catch (error) {
      console.error("Failed to send export email:", error);
    }
  }

  // GET /api/v1/products/categories
  async getCategories(req, res) {
    try {
      const categories = await Product.findAll({
        attributes: ["category"],
        where: { isActive: true },
        group: ["category"],
        order: [["category", "ASC"]],
      });

      const categoryList = categories.map((item) => item.category);

      res.json({
        data: categoryList,
        total: categoryList.length,
      });
    } catch (error) {
      console.error("Get categories error:", error);
      res.status(500).json({
        error: "Internal server error",
        message: "An error occurred while fetching categories",
      });
    }
  }
}

module.exports = new ProductController();
