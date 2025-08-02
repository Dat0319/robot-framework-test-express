"use strict";

const bcrypt = require("bcryptjs");

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash("testpassword123", saltRounds);

    await queryInterface.bulkInsert("users", [
      {
        username: "testuser@example.com",
        email: "testuser@example.com",
        password: hashedPassword,
        first_name: "Test",
        last_name: "User",
        phone: "+1234567890",
        is_active: true,
        is_email_verified: true,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        username: "admin",
        email: "admin@example.com",
        password: hashedPassword,
        first_name: "Admin",
        last_name: "User",
        phone: "+1234567891",
        is_active: true,
        is_email_verified: true,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        username: "demo_user",
        email: "demo@example.com",
        password: hashedPassword,
        first_name: "Demo",
        last_name: "User",
        is_active: true,
        is_email_verified: false,
        created_at: new Date(),
        updated_at: new Date(),
      },
    ]);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete("users", null, {});
  },
};
