const express = require("express");
const authController = require("../controllers/authController");
const { authenticateToken } = require("../middleware/auth");
const { validateAuth } = require("../middleware/validation");

const router = express.Router();

// POST /api/v1/auth/login
router.post("/login", validateAuth.login, authController.login);

// POST /api/v1/auth/refresh
router.post("/refresh", validateAuth.refreshToken, authController.refreshToken);

// POST /api/v1/auth/logout
router.post("/logout", authenticateToken, authController.logout);

// GET /api/v1/auth/me
router.get("/me", authenticateToken, authController.getCurrentUser);

// POST /api/v1/auth/register (optional - for user registration)
router.post("/register", validateAuth.register, authController.register);

module.exports = router;
