import nodemailer from "nodemailer";

class EmailService {
  constructor() {
    this.transporter = null;
    this.init();
  }

  async init() {
    try {
      // Generate a test account on Ethereal automatically
      const testAccount = await nodemailer.createTestAccount();
      
      this.transporter = nodemailer.createTransport({
        host: "smtp.ethereal.email",
        port: 587,
        secure: false, 
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
      
      console.log(`[EmailService] Ready. Test account: ${testAccount.user}`);
    } catch (err) {
      console.error("[EmailService] Failed to initialize Ethereal test account:", err);
    }
  }

  async sendOrderConfirmation(userEmail, userName, orderId, totalAmount) {
    if (!this.transporter) {
      console.warn("[EmailService] Transporter not ready, cannot send order confirmation.");
      return;
    }

    try {
      const htmlBody = `
        <div style="font-family: sans-serif; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #ddd; padding: 20px;">
          <h1 style="text-align: center; color: #111; letter-spacing: 2px;">AURA LUXURY</h1>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
          <h2>Order Confirmation</h2>
          <p>Dear ${userName},</p>
          <p>Thank you for shopping with AURA. We have received your order and it is currently being processed.</p>
          <div style="background-color: #f9fafb; padding: 15px; border-radius: 4px; margin: 20px 0;">
            <p><strong>Order ID:</strong> ${orderId}</p>
            <p><strong>Total Amount:</strong> $${totalAmount}</p>
            <p><strong>Status:</strong> Processing</p>
          </div>
          <p>We will notify you once your items have been shipped.</p>
          <br/>
          <p>Warm regards,<br/>The AURA Team</p>
        </div>
      `;

      const info = await this.transporter.sendMail({
        from: '"AURA Luxury Fashion" <no-reply@aurafashion.com>',
        to: userEmail,
        subject: `Your AURA Order Confirmation - ${orderId}`,
        html: htmlBody,
      });

      console.log(`[EmailService] Order Confirmation sent to ${userEmail}`);
      console.log(`[EmailService] Preview URL: ${nodemailer.getTestMessageUrl(info)}`);
    } catch (err) {
      console.error("[EmailService] Error sending email:", err);
    }
  }
}

export default new EmailService();
