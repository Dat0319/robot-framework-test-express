const nodemailer = require("nodemailer");
const { User } = require("../models");

class EmailService {
  constructor() {
    this.transporter = this.createTransporter();
  }

  createTransporter() {
    return nodemailer.createTransporter({
      host: process.env.EMAIL_HOST || "smtp.gmail.com",
      port: process.env.EMAIL_PORT || 587,
      secure: process.env.EMAIL_SECURE === "true",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });
  }

  async sendMail(to, subject, html, attachments = []) {
    try {
      const mailOptions = {
        from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
        to,
        subject,
        html,
        attachments,
      };

      const result = await this.transporter.sendMail(mailOptions);
      console.log("Email sent successfully:", result.messageId);
      return result;
    } catch (error) {
      console.error("Email sending failed:", error);
      throw error;
    }
  }

  async sendExportSuccessEmail(userId, downloadLink) {
    try {
      const user = await User.findByPk(userId);
      if (!user) {
        throw new Error("User not found");
      }

      const subject = "Product Export Complete";
      const html = this.getExportSuccessTemplate(
        user.firstName || user.username,
        downloadLink
      );

      await this.sendMail(user.email, subject, html);
    } catch (error) {
      console.error("Failed to send export success email:", error);
      throw error;
    }
  }

  async sendExportFailureEmail(userId, errorMessage) {
    try {
      const user = await User.findByPk(userId);
      if (!user) {
        throw new Error("User not found");
      }

      const subject = "Product Export Failed";
      const html = this.getExportFailureTemplate(
        user.firstName || user.username,
        errorMessage
      );

      await this.sendMail(user.email, subject, html);
    } catch (error) {
      console.error("Failed to send export failure email:", error);
      throw error;
    }
  }

  async sendMailExportDepotSupplies(downloadLink, userId) {
    // Alias for Robot Framework test compatibility
    return await this.sendExportSuccessEmail(userId, downloadLink);
  }

  async sendMailExportStation(message, userId) {
    // Alias for Robot Framework test compatibility
    return await this.sendExportFailureEmail(userId, message);
  }

  getExportSuccessTemplate(userName, downloadLink) {
    const expirationHours = process.env.PRESIGNED_URL_EXPIRES
      ? Math.floor(process.env.PRESIGNED_URL_EXPIRES / 3600)
      : 1;

    return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <title>Export Complete</title>
        <style>
            body {
                font-family: Arial, sans-serif;
                line-height: 1.6;
                color: #333;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
            }
            .header {
                background-color: #4CAF50;
                color: white;
                padding: 20px;
                text-align: center;
                border-radius: 5px 5px 0 0;
            }
            .content {
                background-color: #f9f9f9;
                padding: 30px;
                border-radius: 0 0 5px 5px;
            }
            .download-button {
                display: inline-block;
                background-color: #4CAF50;
                color: white;
                padding: 15px 30px;
                text-decoration: none;
                border-radius: 5px;
                margin: 5px;
            }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>Export Complete</h1>
        </div>
        <div class="content">
            <p>Hello ${userName},</p>
            <p>Your export has completed successfully. You can download the file below:</p>
            <p><a href="${downloadLink}" class="download-button">Download File</a></p>
            <p>This link will expire in ${expirationHours} hours.</p>
            <p>Thank you for using our service!</p>
        </div>
    </body>
    </html>
    `;
  }

  getExportFailureTemplate(userName, errorMessage) {
    return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <title>Export Failure</title>
    </head>
    <body>
        <p>Hello ${userName},</p>
        <p>There was an error processing your export. Please try again later.</p>
        <p>Error message: ${errorMessage}</p>
        <p>Thank you for using our service!</p>
    </body>
    </html>
    `;
  }
}
