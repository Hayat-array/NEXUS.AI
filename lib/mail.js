import nodemailer from "nodemailer";

const SMTP_USER = process.env.SMTP_USER;
const SMTP_PASS = process.env.SMTP_PASS;
const SMTP_HOST = process.env.SMTP_HOST || "smtp.gmail.com";
const SMTP_PORT = Number(process.env.SMTP_PORT) || 587;

const transporter = nodemailer.createTransport({
  host: SMTP_HOST,
  port: SMTP_PORT,
  secure: SMTP_PORT === 465, // True for 465, false for 587
  auth: {
    user: SMTP_USER,
    pass: SMTP_PASS,
  },
});

/**
 * Sends a gorgeous futuristic verification email with a 6-digit OTP code.
 * @param {string} email 
 * @param {string} name 
 * @param {string} otp 
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export async function sendOtpEmail(email, name, otp) {
  const mailOptions = {
    from: `"NEXUS.AI Team" <${SMTP_USER}>`,
    to: email,
    subject: "⚡ NEXUS.AI - Verify Your Academic Account Profile",
    html: `
      <div style="background-color: #030712; color: #f3f4f6; font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; padding: 40px 20px; text-align: center; border-radius: 20px;">
        <div style="max-w: 500px; margin: 0 auto; background-color: #0b0f1a; border: 1px solid rgba(255, 255, 255, 0.08); padding: 40px; border-radius: 24px; box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);">
          
          <!-- Logo header -->
          <div style="margin-bottom: 30px;">
            <span style="font-size: 24px; font-weight: 900; letter-spacing: 3px; color: #ffffff; font-family: 'Orbitron', 'Segoe UI', sans-serif;">
              NEXUS<span style="color: #7c3aed;">.AI</span>
            </span>
          </div>

          <h2 style="color: #ffffff; font-size: 22px; font-weight: 700; margin-bottom: 10px;">Verify Your Identity</h2>
          <p style="color: #9ca3af; font-size: 14px; line-height: 1.5; margin-bottom: 30px;">
            Hello ${name}, welcome to NEXUS.AI. Enter the 6-digit cryptographic security code below to synchronize and activate your Student Profile dashboard.
          </p>

          <!-- OTP Code Box -->
          <div style="background: linear-gradient(135deg, rgba(124, 58, 237, 0.15), rgba(6, 182, 212, 0.15)); border: 1px solid #7c3aed; border-radius: 16px; padding: 20px; margin: 30px 0;">
            <span style="font-family: monospace; font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #06b6d4; text-shadow: 0 0 10px rgba(6, 182, 212, 0.3);">
              ${otp}
            </span>
          </div>

          <p style="color: #ef4444; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 30px;">
            ⚠️ This security key expires in 5 minutes.
          </p>

          <hr style="border: 0; border-top: 1px solid rgba(255, 255, 255, 0.05); margin-bottom: 20px;" />

          <p style="color: #6b7280; font-size: 11px; line-height: 1.4;">
            If you did not request this registry sequence, you can safely ignore this email. All unverified sessions are deleted automatically.
          </p>

        </div>
      </div>
    `,
  };

  try {
    console.log(`SMTP Client: Dispatching OTP mail to ${email}...`);
    await transporter.sendMail(mailOptions);
    console.log(`✓ SMTP Success: Verification key dispatched to ${email}!`);
    return { success: true };
  } catch (error) {
    console.error("⚠️ SMTP FAILURE: Sandboxed offline network block.", error.message);
    return { success: false, error: error.message };
  }
}
