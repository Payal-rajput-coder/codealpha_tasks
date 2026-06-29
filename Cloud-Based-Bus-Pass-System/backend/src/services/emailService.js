const nodemailer = require('nodemailer');
const logger = require('../utils/logger');

const transporter = nodemailer.createTransporter({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: process.env.EMAIL_PORT == 465,
  auth: {
    user: process.env.EMAIL_USERNAME,
    pass: process.env.EMAIL_PASSWORD,
  },
});

const emailTemplates = {
  emailVerification: (data) => ({
    subject: 'Verify Your Email - BusPass Cloud',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f8f9fa; padding: 20px;">
        <div style="background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
          <h1 style="color: #00d4aa; margin: 0; font-size: 28px;">🚌 BusPass Cloud</h1>
          <p style="color: #ffffff; margin: 10px 0 0;">Your digital journey companion</p>
        </div>
        <div style="background: #ffffff; padding: 30px; border-radius: 0 0 12px 12px;">
          <h2 style="color: #1a1a2e;">Hello ${data.name}! 👋</h2>
          <p style="color: #666; line-height: 1.6;">Thank you for registering with BusPass Cloud. Please verify your email address to get started.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${data.verificationUrl}" style="background: linear-gradient(135deg, #00d4aa, #0094ff); color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: bold; display: inline-block;">
              ✅ Verify My Email
            </a>
          </div>
          <p style="color: #999; font-size: 14px;">This link expires in 24 hours. If you didn't register, please ignore this email.</p>
        </div>
      </div>
    `,
  }),

  bookingConfirmation: (data) => ({
    subject: `Booking Confirmed ✓ - ${data.booking.bookingId}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
          <h1 style="color: #00d4aa; margin: 0;">🎫 Booking Confirmed!</h1>
        </div>
        <div style="background: #fff; padding: 30px; border-radius: 0 0 12px 12px;">
          <h2>Hello ${data.name},</h2>
          <p>Your booking has been confirmed. Here are your details:</p>
          <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p><strong>Booking ID:</strong> ${data.booking.bookingId}</p>
            <p><strong>Route:</strong> ${data.booking.route?.name}</p>
            <p><strong>Date:</strong> ${new Date(data.booking.schedule?.date).toLocaleDateString()}</p>
            <p><strong>Departure:</strong> ${data.booking.schedule?.departureTime}</p>
            <p><strong>Passengers:</strong> ${data.booking.totalPassengers}</p>
            <p><strong>Total Amount:</strong> ₹${data.booking.totalAmount}</p>
          </div>
          <div style="text-align: center; margin: 20px 0;">
            <p><strong>Your QR Code Ticket:</strong></p>
            <img src="${data.qrCode}" alt="QR Code" style="width: 200px; height: 200px; border: 2px solid #00d4aa; padding: 10px; border-radius: 8px;" />
          </div>
          <p style="color: #666;">Present this QR code to the conductor for verification. Happy journey! 🚌</p>
        </div>
      </div>
    `,
  }),

  passActivation: (data) => ({
    subject: `Bus Pass Activated - ${data.pass.passId}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
          <h1 style="color: #00d4aa; margin: 0;">🎟️ Pass Activated!</h1>
        </div>
        <div style="background: #fff; padding: 30px; border-radius: 0 0 12px 12px;">
          <h2>Hello ${data.name},</h2>
          <p>Your bus pass is now active and ready to use!</p>
          <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p><strong>Pass ID:</strong> ${data.pass.passId}</p>
            <p><strong>Type:</strong> ${data.pass.passType?.toUpperCase()} Pass</p>
            <p><strong>Route:</strong> ${data.pass.route?.name}</p>
            <p><strong>Valid From:</strong> ${new Date(data.pass.startDate).toLocaleDateString()}</p>
            <p><strong>Valid Until:</strong> ${new Date(data.pass.endDate).toLocaleDateString()}</p>
          </div>
          <div style="text-align: center;">
            <img src="${data.qrCode}" alt="Pass QR Code" style="width: 200px; height: 200px; border: 2px solid #00d4aa; padding: 10px; border-radius: 8px;" />
          </div>
        </div>
      </div>
    `,
  }),

  renewalReminder: (data) => ({
    subject: `Your Bus Pass Expires in ${data.daysRemaining} Day(s) - Renew Now`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #f39c12 0%, #e74c3c 100%); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
          <h1 style="color: #fff; margin: 0;">⚠️ Pass Expiring Soon!</h1>
        </div>
        <div style="background: #fff; padding: 30px; border-radius: 0 0 12px 12px;">
          <h2>Hello ${data.name},</h2>
          <p>Your bus pass <strong>${data.passId}</strong> expires in <strong>${data.daysRemaining} day(s)</strong> on ${data.expiryDate}.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL}/passes/renew/${data.passId}" style="background: linear-gradient(135deg, #00d4aa, #0094ff); color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: bold;">
              🔄 Renew My Pass
            </a>
          </div>
        </div>
      </div>
    `,
  }),

  passwordReset: (data) => ({
    subject: 'Password Reset Request - BusPass Cloud',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #1a1a2e; padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
          <h1 style="color: #00d4aa; margin: 0;">🔐 Reset Password</h1>
        </div>
        <div style="background: #fff; padding: 30px; border-radius: 0 0 12px 12px;">
          <h2>Hello ${data.name},</h2>
          <p>We received a request to reset your password. Click below to proceed:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${data.resetUrl}" style="background: #e74c3c; color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: bold;">
              Reset Password
            </a>
          </div>
          <p style="color: #999; font-size: 14px;">This link expires in 1 hour. If you did not request this, please ignore this email.</p>
        </div>
      </div>
    `,
  }),
};

const sendEmail = async ({ to, subject, template, data, html }) => {
  try {
    const emailContent = template && emailTemplates[template]
      ? emailTemplates[template](data)
      : { subject, html };

    const mailOptions = {
      from: `"${process.env.EMAIL_FROM_NAME}" <${process.env.EMAIL_FROM}>`,
      to,
      subject: emailContent.subject || subject,
      html: emailContent.html || html,
    };

    const info = await transporter.sendMail(mailOptions);
    logger.info(`Email sent: ${info.messageId} to ${to}`);
    return info;
  } catch (error) {
    logger.error(`Email send failed to ${to}:`, error);
    throw error;
  }
};

const sendRenewalReminders = async () => {
  const Pass = require('../models/Pass');
  const User = require('../models/User');

  const threeDaysFromNow = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
  const oneDayFromNow = new Date(Date.now() + 24 * 60 * 60 * 1000);

  const expiringPasses = await Pass.find({
    status: 'active',
    endDate: { $lte: threeDaysFromNow, $gte: oneDayFromNow },
  }).populate('user');

  for (const pass of expiringPasses) {
    const daysRemaining = Math.ceil((pass.endDate - new Date()) / (1000 * 60 * 60 * 24));
    try {
      await sendEmail({
        to: pass.user.email,
        template: 'renewalReminder',
        data: {
          name: pass.user.name,
          passId: pass.passId,
          daysRemaining,
          expiryDate: pass.endDate.toLocaleDateString(),
        },
      });

      await Pass.findByIdAndUpdate(pass._id, {
        $push: { renewalReminders: { sentAt: new Date(), channel: 'email' } },
      });
    } catch (error) {
      logger.error(`Renewal reminder failed for pass ${pass.passId}:`, error);
    }
  }

  logger.info(`Sent ${expiringPasses.length} renewal reminders`);
};

module.exports = { sendEmail, sendRenewalReminders };
