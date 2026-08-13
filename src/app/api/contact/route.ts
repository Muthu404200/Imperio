import { NextRequest, NextResponse } from "next/server";
import getTransporter from "@/lib/mail";

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/contact
//
// Receives a contact form submission and forwards it to the admin inbox via
// Nodemailer. The customer's email is set as Reply-To so the admin can reply
// directly.
//
// Security notes:
//  - All SMTP credentials remain server-side (EMAIL_USER, EMAIL_PASS).
//  - No internal error details are exposed to the caller.
//  - isSubmitting state on the client prevents duplicate submissions while
//    the request is in-flight.
// ─────────────────────────────────────────────────────────────────────────────

interface ContactBody {
  firstName: string;
  lastName: string;
  email: string;
  subject?: string;
  message: string;
}

export async function POST(req: NextRequest) {
  try {
    // ── Parse body ────────────────────────────────────────────
    let body: ContactBody;
    try {
      body = (await req.json()) as ContactBody;
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid request body." },
        { status: 400 }
      );
    }

    const { firstName, lastName, email, subject, message } = body;

    // ── Server-side validation ────────────────────────────────
    if (!firstName?.trim() || !lastName?.trim()) {
      return NextResponse.json(
        { success: false, message: "Name is required." },
        { status: 400 }
      );
    }

    if (!email?.trim()) {
      return NextResponse.json(
        { success: false, message: "Email address is required." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!message?.trim()) {
      return NextResponse.json(
        { success: false, message: "Message cannot be empty." },
        { status: 400 }
      );
    }

    // ── Resolve admin destination ─────────────────────────────
    const adminEmail =
      process.env.CONTACT_EMAIL ||
      process.env.ADMIN_EMAIL ||
      "imperio0718@gmail.com";

    const customerName = `${firstName.trim()} ${lastName.trim()}`;
    const subjectLine = subject?.trim()
      ? `[Contact Form] ${subject.trim()} — from ${customerName}`
      : `[Contact Form] New Message from ${customerName}`;

    // ── Build HTML email body ─────────────────────────────────
    const htmlBody = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${subjectLine}</title>
</head>
<body style="margin:0;padding:0;background-color:#f3f4f6;font-family:'Segoe UI',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f3f4f6;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="580" cellpadding="0" cellspacing="0" style="max-width:580px;width:100%;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">

          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#1e293b 0%,#0f172a 100%);padding:28px 36px;border-bottom:3px solid #c9a84c;">
              <p style="margin:0 0 4px;font-size:11px;letter-spacing:3px;color:#94a3b8;text-transform:uppercase;">Imperio Admin</p>
              <h1 style="margin:0;font-size:20px;color:#ffffff;font-weight:700;">📩 New Contact Form Message</h1>
            </td>
          </tr>

          <!-- Sender Details -->
          <tr>
            <td style="padding:28px 36px 20px;">
              <h2 style="margin:0 0 16px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#6b7280;border-bottom:1px solid #e5e7eb;padding-bottom:10px;">Sender Details</h2>
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td width="120" style="padding:6px 0;color:#6b7280;font-size:13px;font-weight:600;">Name</td>
                  <td style="padding:6px 0;color:#111827;font-size:14px;font-weight:700;">${customerName}</td>
                </tr>
                <tr>
                  <td style="padding:6px 0;color:#6b7280;font-size:13px;font-weight:600;">Email</td>
                  <td style="padding:6px 0;"><a href="mailto:${email.trim()}" style="color:#2563eb;font-size:14px;text-decoration:none;">${email.trim()}</a></td>
                </tr>
                ${subject?.trim() ? `<tr>
                  <td style="padding:6px 0;color:#6b7280;font-size:13px;font-weight:600;">Subject</td>
                  <td style="padding:6px 0;color:#374151;font-size:14px;">${subject.trim()}</td>
                </tr>` : ""}
              </table>
            </td>
          </tr>

          <!-- Message -->
          <tr>
            <td style="padding:0 36px 28px;">
              <h2 style="margin:0 0 12px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#6b7280;border-bottom:1px solid #e5e7eb;padding-bottom:10px;">Message</h2>
              <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:20px;">
                <p style="margin:0;color:#374151;font-size:14px;line-height:1.8;white-space:pre-wrap;">${message.trim().replace(/</g, "&lt;").replace(/>/g, "&gt;")}</p>
              </div>
            </td>
          </tr>

          <!-- Reply Note -->
          <tr>
            <td style="padding:0 36px 28px;">
              <p style="margin:0;color:#6b7280;font-size:12px;background:#fefce8;border:1px solid #fef08a;padding:12px 16px;border-radius:6px;">
                💡 <strong>Reply directly</strong> to this email to respond to the customer at <a href="mailto:${email.trim()}" style="color:#2563eb;">${email.trim()}</a>.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f9fafb;padding:20px 36px;border-top:1px solid #e5e7eb;text-align:center;">
              <p style="margin:0;color:#9ca3af;font-size:12px;">
                Imperio Contact Form • Automated Notification<br/>
                © ${new Date().getFullYear()} Imperio. All rights reserved.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

    // ── Send via Nodemailer ───────────────────────────────────
    const transporter = getTransporter();

    await transporter.sendMail({
      from: `"Imperio Contact" <${process.env.EMAIL_USER}>`,
      to: adminEmail,
      replyTo: `"${customerName}" <${email.trim()}>`,
      subject: subjectLine,
      html: htmlBody,
    });

    console.log(
      `[contact-api] Message forwarded to ${adminEmail} from ${email.trim()}`
    );

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: unknown) {
    // Log full error server-side; return a safe message to the client
    console.error("[contact-api] Error sending contact email:", error);
    return NextResponse.json(
      {
        success: false,
        message:
          "We could not send your message at this time. Please try again later or email us directly at imperio0718@gmail.com.",
      },
      { status: 500 }
    );
  }
}
