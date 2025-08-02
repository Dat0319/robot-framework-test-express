const { User } = require("../models");
const { generateTokens, verifyRefreshToken } = require("../middleware/auth");

class AuthController {
  // POST /api/v1/auth/login
  async login(req, res) {
    try {
      const { username, password } = req.body;

      // Find user by username or email
      const user = await User.findOne({
        where: {
          [User.sequelize.Sequelize.Op.or]: [{ username }, { email: username }],
        },
      });

      if (!user || !user.isActive) {
        return res.status(401).json({
          error: "Invalid credentials",
          message: "Username or password is incorrect",
        });
      }

      // Validate password
      const isValidPassword = await user.validatePassword(password);
      if (!isValidPassword) {
        return res.status(401).json({
          error: "Invalid credentials",
          message: "Username or password is incorrect",
        });
      }

      // Generate tokens
      const { accessToken, refreshToken } = generateTokens(user.id);

      // Calculate expiration times
      const accessTokenExpiresIn = 3600; // 1 hour in seconds
      const refreshTokenExpiresAt = new Date();
      refreshTokenExpiresAt.setDate(refreshTokenExpiresAt.getDate() + 7); // 7 days

      // Update user with refresh token and last login
      await user.update({
        refreshToken,
        refreshTokenExpiresAt,
        lastLoginAt: new Date(),
      });

      res.json({
        token: accessToken,
        refresh_token: refreshToken,
        user_id: user.id,
        expires_in: accessTokenExpiresIn,
        token_type: "Bearer",
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          first_name: user.firstName,
          last_name: user.lastName,
        },
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({
        error: "Internal server error",
        message: "An error occurred during login",
      });
    }
  }

  // POST /api/v1/auth/refresh
  async refreshToken(req, res) {
    try {
      const { refresh_token } = req.body;

      if (!refresh_token) {
        return res.status(401).json({
          error: "Refresh token required",
          message: "Refresh token is missing",
        });
      }

      // Verify refresh token
      let decoded;
      try {
        decoded = verifyRefreshToken(refresh_token);
      } catch (error) {
        return res.status(401).json({
          error: "Invalid refresh token",
          message: "Refresh token is invalid or expired",
        });
      }

      // Find user and validate refresh token
      const user = await User.findByPk(decoded.userId);

      if (!user || !user.isActive || user.refreshToken !== refresh_token) {
        return res.status(401).json({
          error: "Invalid refresh token",
          message: "Refresh token is invalid",
        });
      }

      // Check if refresh token is expired
      if (new Date() > user.refreshTokenExpiresAt) {
        return res.status(401).json({
          error: "Refresh token expired",
          message: "Refresh token has expired, please login again",
        });
      }

      // Generate new tokens
      const { accessToken, refreshToken: newRefreshToken } = generateTokens(
        user.id
      );

      // Update refresh token in database
      const newRefreshTokenExpiresAt = new Date();
      newRefreshTokenExpiresAt.setDate(newRefreshTokenExpiresAt.getDate() + 7);

      await user.update({
        refreshToken: newRefreshToken,
        refreshTokenExpiresAt: newRefreshTokenExpiresAt,
      });

      res.json({
        token: accessToken,
        refresh_token: newRefreshToken,
        expires_in: 3600,
        token_type: "Bearer",
      });
    } catch (error) {
      console.error("Refresh token error:", error);
      res.status(500).json({
        error: "Internal server error",
        message: "An error occurred during token refresh",
      });
    }
  }

  // POST /api/v1/auth/logout
  async logout(req, res) {
    try {
      const user = req.user;

      // Clear refresh token
      await user.update({
        refreshToken: null,
        refreshTokenExpiresAt: null,
      });

      res.json({
        message: "Logged out successfully",
      });
    } catch (error) {
      console.error("Logout error:", error);
      res.status(500).json({
        error: "Internal server error",
        message: "An error occurred during logout",
      });
    }
  }

  // GET /api/v1/auth/me
  async getCurrentUser(req, res) {
    try {
      const user = req.user;

      res.json({
        user_id: user.id,
        username: user.username,
        email: user.email,
        first_name: user.firstName,
        last_name: user.lastName,
        phone: user.phone,
        is_active: user.isActive,
        is_email_verified: user.isEmailVerified,
        last_login_at: user.lastLoginAt,
        created_at: user.createdAt,
        updated_at: user.updatedAt,
      });
    } catch (error) {
      console.error("Get current user error:", error);
      res.status(500).json({
        error: "Internal server error",
        message: "An error occurred while fetching user data",
      });
    }
  }

  // POST /api/v1/auth/register (if you want to support registration)
  async register(req, res) {
    try {
      const { username, email, password, firstName, lastName, phone } =
        req.body;

      // Check if user already exists
      const existingUser = await User.findOne({
        where: {
          [User.sequelize.Sequelize.Op.or]: [{ username }, { email }],
        },
      });

      if (existingUser) {
        return res.status(409).json({
          error: "User already exists",
          message: "Username or email is already taken",
        });
      }

      // Create new user
      const user = await User.create({
        username,
        email,
        password,
        firstName,
        lastName,
        phone,
      });

      // Generate tokens
      const { accessToken, refreshToken } = generateTokens(user.id);

      // Update user with refresh token
      const refreshTokenExpiresAt = new Date();
      refreshTokenExpiresAt.setDate(refreshTokenExpiresAt.getDate() + 7);

      await user.update({
        refreshToken,
        refreshTokenExpiresAt,
      });

      res.status(201).json({
        message: "User created successfully",
        token: accessToken,
        refresh_token: refreshToken,
        user_id: user.id,
        expires_in: 3600,
        token_type: "Bearer",
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          first_name: user.firstName,
          last_name: user.lastName,
        },
      });
    } catch (error) {
      console.error("Registration error:", error);

      if (error.name === "SequelizeValidationError") {
        return res.status(400).json({
          error: "Validation error",
          message: "Invalid input data",
          details: error.errors.map((err) => ({
            field: err.path,
            message: err.message,
          })),
        });
      }

      res.status(500).json({
        error: "Internal server error",
        message: "An error occurred during registration",
      });
    }
  }
}

module.exports = new AuthController();
