const express = require("express");
const { sequelize } = require("../models");

const router = express.Router();

// Basic health check
router.get("/", async (req, res) => {
  try {
    const health = {
      status: "healthy",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || "development",
      version: "1.0.0",
    };

    res.json(health);
  } catch (error) {
    res.status(503).json({
      status: "unhealthy",
      timestamp: new Date().toISOString(),
      error: error.message,
    });
  }
});

// Detailed health check with dependencies
router.get("/detailed", async (req, res) => {
  const health = {
    status: "healthy",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || "development",
    version: "1.0.0",
    services: {},
  };

  let overallHealthy = true;

  // Check database connection
  try {
    await sequelize.authenticate();
    health.services.database = {
      status: "healthy",
      message: "Database connection successful",
    };
  } catch (error) {
    overallHealthy = false;
    health.services.database = {
      status: "unhealthy",
      message: error.message,
    };
  }

  // Check email service
  try {
    const emailService = require("../services/emailService");
    const emailHealthy = await emailService.testConnection();
    health.services.email = {
      status: emailHealthy ? "healthy" : "unhealthy",
      message: emailHealthy
        ? "Email service available"
        : "Email service unavailable",
    };
  } catch (error) {
    health.services.email = {
      status: "unhealthy",
      message: error.message,
    };
  }

  // Memory usage
  const memUsage = process.memoryUsage();
  health.services.memory = {
    status: "healthy",
    usage: {
      rss: `${Math.round(memUsage.rss / 1024 / 1024)} MB`,
      heapTotal: `${Math.round(memUsage.heapTotal / 1024 / 1024)} MB`,
      heapUsed: `${Math.round(memUsage.heapUsed / 1024 / 1024)} MB`,
      external: `${Math.round(memUsage.external / 1024 / 1024)} MB`,
    },
  };

  health.status = overallHealthy ? "healthy" : "degraded";

  const statusCode = overallHealthy ? 200 : 503;
  res.status(statusCode).json(health);
});

module.exports = router;
