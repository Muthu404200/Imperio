import nodemailer from "nodemailer";

/**
 * Singleton Nodemailer transporter.
 * Re-uses a single connection across the application lifetime to avoid
 * creating a new transporter (and SMTP connection) on every email send.
 *
 * Uses explicit Gmail SMTP settings (rather than the service shorthand)
 * for better reliability, debuggability, and port-agnostic configuration.
 *
 * IMPORTANT: EMAIL_PASS must be a Gmail App Password (16 chars, no spaces),
 * NOT your regular Google account password.
 * Generate one at: https://myaccount.google.com/apppasswords
 */
let transporter: nodemailer.Transporter | null = null;
let verified = false;

function getTransporter(): nodemailer.Transporter {
  if (transporter) return transporter;

  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;

  if (!user || !pass) {
    // Surface this prominently in Vercel logs so missing env vars are immediately visible
    console.warn(
      "[mail] ⚠️  EMAIL_USER or EMAIL_PASS is not set. " +
      "Emails will not be sent until these are configured in Vercel Environment Variables."
    );
    throw new Error(
      "EMAIL_USER and EMAIL_PASS environment variables must be set. " +
      "EMAIL_PASS must be a Gmail App Password, not your regular Google password."
    );
  }

  transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true, // use SSL
    auth: { user, pass },
    tls: {
      // IMPORTANT: Must be false so Gmail SMTP works in all environments including
      // Vercel serverless. Previously this was set to `true` in production which
      // caused the TLS handshake to fail silently — all emails were silently dropped.
      // Gmail's smtp.gmail.com:465 uses a valid certificate; nodemailer handles it
      // correctly without the strict verification override.
      rejectUnauthorized: false,
    },
    // Keep connection alive to avoid reconnecting on every email
    pool: true,
    maxConnections: 5,
    maxMessages: 100,
  });

  // Verify SMTP credentials on first transporter creation (non-blocking)
  if (!verified) {
    transporter.verify((err) => {
      if (err) {
        const isAuthError =
          err.message.includes("EAUTH") ||
          err.message.includes("Invalid login") ||
          err.message.includes("Username and Password not accepted");

        if (isAuthError) {
          console.error(
            "[mail] ❌ Gmail SMTP authentication failed.\n" +
            "  → EMAIL_PASS must be a Gmail App Password (16-char), not your Google account password.\n" +
            "  → Generate one at: https://myaccount.google.com/apppasswords\n" +
            "  → Error:", err.message
          );
        } else {
          console.error("[mail] ❌ SMTP verification failed:", err.message);
        }
      } else {
        console.log("[mail] ✅ Gmail SMTP connection verified successfully.");
        verified = true;
      }
    });
  }

  return transporter;
}

export default getTransporter;
