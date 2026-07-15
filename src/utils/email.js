import nodemailer from "nodemailer";
import logger from "./logger.js";

/**
 * Dispatches an email using SMTP transport, falls back to logger in development.
 * @param {Object} options - Email parameters
 * @param {String} options.email - Recipient address
 * @param {String} options.subject - Email subject
 * @param {String} options.message - Text/HTML body
 */
export const sendEmail = async (options) => {
  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT || 2525;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  // Log emails in console if SMTP credentials are not configured or process is in development
  if (!host || !user || !pass || process.env.NODE_ENV !== "production") {
    logger.info(`[SMTP FALLBACK] Outgoing Email Dispatched:
      To: ${options.email}
      Subject: ${options.subject}
      Body: ${options.message}
    `);
    return;
  }

  // Create transporter configuration
  const transporter = nodemailer.createTransport({
    host,
    port,
    auth: {
      user,
      pass
    }
  });

  const mailOptions = {
    from: `${process.env.FROM_NAME || "AURA Fashion"} <${process.env.FROM_EMAIL || "noreply@aurafashion.com"}>`,
    to: options.email,
    subject: options.subject,
    html: options.message
  };

  await transporter.sendMail(mailOptions);
};

export default sendEmail;
