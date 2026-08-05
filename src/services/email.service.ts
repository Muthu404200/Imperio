import getTransporter from "@/lib/mail";
import { IOrderItem, IOrderAddress } from "@/models/Order";

// ─────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────

export interface OrderEmailPayload {
  orderNumber: string;
  customerName: string;
  email: string;
  phone: string;
  items: IOrderItem[];
  subtotal: number;
  tax?: number;
  shippingFee?: number;
  discount?: number;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  shippingAddress: IOrderAddress;
  createdAt: Date;
}

// ─────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────

function formatCurrency(amount: number): string {
  return `₹${amount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  }).format(new Date(date));
}

function formatAddress(addr: IOrderAddress): string {
  return [addr.street, addr.city, addr.state, addr.zipCode, addr.country]
    .filter(Boolean)
    .join(", ");
}

function buildProductRowsHtml(items: IOrderItem[]): string {
  return items
    .map(
      (item) => `
    <tr>
      <td style="padding:12px 16px;border-bottom:1px solid #2a2a2a;color:#e5e5e5;font-size:14px;">
        ${item.name}
        ${item.selectedSize && item.selectedSize !== "Standard" ? `<br/><span style="color:#888;font-size:12px;">Size: ${item.selectedSize}</span>` : ""}
        ${item.selectedColor && item.selectedColor !== "Default" ? `<br/><span style="color:#888;font-size:12px;">Color: ${item.selectedColor}</span>` : ""}
      </td>
      <td style="padding:12px 16px;border-bottom:1px solid #2a2a2a;color:#e5e5e5;font-size:14px;text-align:center;">${item.quantity}</td>
      <td style="padding:12px 16px;border-bottom:1px solid #2a2a2a;color:#e5e5e5;font-size:14px;text-align:right;">${formatCurrency(item.price)}</td>
      <td style="padding:12px 16px;border-bottom:1px solid #2a2a2a;color:#c9a84c;font-size:14px;font-weight:600;text-align:right;">${formatCurrency(item.price * item.quantity)}</td>
    </tr>`
    )
    .join("");
}

function buildAdminProductRowsHtml(items: IOrderItem[]): string {
  return items
    .map(
      (item) => `
    <tr>
      <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;color:#374151;font-size:14px;">
        ${item.name}
        ${item.selectedSize && item.selectedSize !== "Standard" ? ` <span style="color:#6b7280;font-size:12px;">(${item.selectedSize})</span>` : ""}
        ${item.selectedColor && item.selectedColor !== "Default" ? ` <span style="color:#6b7280;font-size:12px;">/ ${item.selectedColor}</span>` : ""}
      </td>
      <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;color:#374151;font-size:14px;text-align:center;">${item.quantity}</td>
      <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;color:#374151;font-size:14px;text-align:right;">${formatCurrency(item.price)}</td>
      <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;color:#111827;font-size:14px;font-weight:700;text-align:right;">${formatCurrency(item.price * item.quantity)}</td>
    </tr>`
    )
    .join("");
}

// ─────────────────────────────────────────────────────────
// Customer Order Confirmation HTML Template
// ─────────────────────────────────────────────────────────

function buildCustomerEmailHtml(payload: OrderEmailPayload): string {
  const {
    orderNumber,
    customerName,
    items,
    subtotal,
    tax = 0,
    shippingFee = 0,
    discount = 0,
    total,
    paymentMethod,
    paymentStatus,
    shippingAddress,
    createdAt,
  } = payload;

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
  const trackingUrl = `${baseUrl}/orders/track?orderNumber=${encodeURIComponent(orderNumber)}`;

  const estimatedDelivery = (() => {
    const d = new Date(createdAt);
    d.setDate(d.getDate() + 7);
    return formatDate(d);
  })();

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Order Confirmation – ${orderNumber}</title>
</head>
<body style="margin:0;padding:0;background-color:#0d0d0d;font-family:'Segoe UI',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#0d0d0d;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="620" cellpadding="0" cellspacing="0" style="max-width:620px;width:100%;">

          <!-- Header / Logo -->
          <tr>
            <td style="background:linear-gradient(135deg,#1a1a1a 0%,#111111 100%);border-radius:12px 12px 0 0;padding:40px 40px 32px;text-align:center;border-bottom:2px solid #c9a84c;">
              <h1 style="margin:0;font-size:32px;letter-spacing:6px;color:#c9a84c;text-transform:uppercase;font-weight:700;">IMPERIO</h1>
              <p style="margin:8px 0 0;color:#888;font-size:12px;letter-spacing:3px;text-transform:uppercase;">Premium Fashion</p>
            </td>
          </tr>

          <!-- Thank You Banner -->
          <tr>
            <td style="background:#1a1a1a;padding:36px 40px 28px;text-align:center;">
              <div style="display:inline-block;background:linear-gradient(135deg,#c9a84c,#e8c96d);border-radius:50%;width:64px;height:64px;line-height:64px;font-size:30px;margin-bottom:20px;">✓</div>
              <h2 style="margin:0 0 10px;color:#ffffff;font-size:24px;font-weight:700;">Order Confirmed!</h2>
              <p style="margin:0;color:#aaa;font-size:15px;line-height:1.6;">
                Thank you for shopping with us, <strong style="color:#c9a84c;">${customerName}</strong>.<br/>
                Your order has been received and is being processed.
              </p>
            </td>
          </tr>

          <!-- Order Meta Info -->
          <tr>
            <td style="background:#161616;padding:0 40px 28px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #2a2a2a;border-radius:8px;overflow:hidden;">
                <tr>
                  <td style="padding:16px 20px;background:#1e1e1e;border-right:1px solid #2a2a2a;" width="50%">
                    <p style="margin:0 0 4px;color:#888;font-size:11px;letter-spacing:2px;text-transform:uppercase;">Order ID</p>
                    <p style="margin:0;color:#c9a84c;font-size:18px;font-weight:700;">${orderNumber}</p>
                  </td>
                  <td style="padding:16px 20px;background:#1e1e1e;" width="50%">
                    <p style="margin:0 0 4px;color:#888;font-size:11px;letter-spacing:2px;text-transform:uppercase;">Order Date</p>
                    <p style="margin:0;color:#e5e5e5;font-size:13px;">${formatDate(createdAt)}</p>
                  </td>
                </tr>
                <tr>
                  <td style="padding:16px 20px;border-top:1px solid #2a2a2a;border-right:1px solid #2a2a2a;" width="50%">
                    <p style="margin:0 0 4px;color:#888;font-size:11px;letter-spacing:2px;text-transform:uppercase;">Payment Method</p>
                    <p style="margin:0;color:#e5e5e5;font-size:13px;">${paymentMethod}</p>
                  </td>
                  <td style="padding:16px 20px;border-top:1px solid #2a2a2a;" width="50%">
                    <p style="margin:0 0 4px;color:#888;font-size:11px;letter-spacing:2px;text-transform:uppercase;">Payment Status</p>
                    <p style="margin:0;">
                      <span style="display:inline-block;background:${paymentStatus === "Paid" ? "#14532d" : "#78350f"};color:${paymentStatus === "Paid" ? "#4ade80" : "#fbbf24"};padding:3px 10px;border-radius:20px;font-size:12px;font-weight:600;">${paymentStatus}</span>
                    </p>
                  </td>
                </tr>
                <tr>
                  <td colspan="2" style="padding:16px 20px;border-top:1px solid #2a2a2a;">
                    <p style="margin:0 0 4px;color:#888;font-size:11px;letter-spacing:2px;text-transform:uppercase;">Estimated Delivery</p>
                    <p style="margin:0;color:#e5e5e5;font-size:13px;">🚚 ${estimatedDelivery}</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Items Ordered -->
          <tr>
            <td style="background:#161616;padding:0 40px 28px;">
              <h3 style="margin:0 0 16px;color:#ffffff;font-size:14px;letter-spacing:2px;text-transform:uppercase;padding-bottom:12px;border-bottom:1px solid #2a2a2a;">Items Ordered</h3>
              <table width="100%" cellpadding="0" cellspacing="0">
                <thead>
                  <tr style="background:#1e1e1e;">
                    <th style="padding:10px 16px;text-align:left;color:#888;font-size:11px;letter-spacing:1px;text-transform:uppercase;font-weight:600;">Product</th>
                    <th style="padding:10px 16px;text-align:center;color:#888;font-size:11px;letter-spacing:1px;text-transform:uppercase;font-weight:600;">Qty</th>
                    <th style="padding:10px 16px;text-align:right;color:#888;font-size:11px;letter-spacing:1px;text-transform:uppercase;font-weight:600;">Price</th>
                    <th style="padding:10px 16px;text-align:right;color:#888;font-size:11px;letter-spacing:1px;text-transform:uppercase;font-weight:600;">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  ${buildProductRowsHtml(items)}
                </tbody>
              </table>
            </td>
          </tr>

          <!-- Order Summary -->
          <tr>
            <td style="background:#161616;padding:0 40px 28px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #2a2a2a;border-radius:8px;overflow:hidden;">
                <tr>
                  <td style="padding:12px 20px;border-bottom:1px solid #2a2a2a;" width="60%">
                    <span style="color:#aaa;font-size:13px;">Subtotal</span>
                  </td>
                  <td style="padding:12px 20px;border-bottom:1px solid #2a2a2a;text-align:right;">
                    <span style="color:#e5e5e5;font-size:13px;">${formatCurrency(subtotal)}</span>
                  </td>
                </tr>
                ${tax > 0 ? `<tr>
                  <td style="padding:12px 20px;border-bottom:1px solid #2a2a2a;">
                    <span style="color:#aaa;font-size:13px;">GST (18%)</span>
                  </td>
                  <td style="padding:12px 20px;border-bottom:1px solid #2a2a2a;text-align:right;">
                    <span style="color:#e5e5e5;font-size:13px;">${formatCurrency(tax)}</span>
                  </td>
                </tr>` : ""}
                ${shippingFee > 0 ? `<tr>
                  <td style="padding:12px 20px;border-bottom:1px solid #2a2a2a;">
                    <span style="color:#aaa;font-size:13px;">Shipping</span>
                  </td>
                  <td style="padding:12px 20px;border-bottom:1px solid #2a2a2a;text-align:right;">
                    <span style="color:#e5e5e5;font-size:13px;">${formatCurrency(shippingFee)}</span>
                  </td>
                </tr>` : `<tr>
                  <td style="padding:12px 20px;border-bottom:1px solid #2a2a2a;">
                    <span style="color:#aaa;font-size:13px;">Shipping</span>
                  </td>
                  <td style="padding:12px 20px;border-bottom:1px solid #2a2a2a;text-align:right;">
                    <span style="color:#4ade80;font-size:13px;">Complimentary</span>
                  </td>
                </tr>`}
                ${discount > 0 ? `<tr>
                  <td style="padding:12px 20px;border-bottom:1px solid #2a2a2a;">
                    <span style="color:#aaa;font-size:13px;">Discount</span>
                  </td>
                  <td style="padding:12px 20px;border-bottom:1px solid #2a2a2a;text-align:right;">
                    <span style="color:#4ade80;font-size:13px;">−${formatCurrency(discount)}</span>
                  </td>
                </tr>` : ""}
                <tr style="background:#1e1e1e;">
                  <td style="padding:16px 20px;">
                    <span style="color:#ffffff;font-size:16px;font-weight:700;letter-spacing:1px;text-transform:uppercase;">Total</span>
                  </td>
                  <td style="padding:16px 20px;text-align:right;">
                    <span style="color:#c9a84c;font-size:22px;font-weight:700;">${formatCurrency(total)}</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Shipping Address -->
          <tr>
            <td style="background:#161616;padding:0 40px 28px;">
              <h3 style="margin:0 0 14px;color:#ffffff;font-size:14px;letter-spacing:2px;text-transform:uppercase;padding-bottom:12px;border-bottom:1px solid #2a2a2a;">Shipping Address</h3>
              <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #2a2a2a;border-radius:8px;">
                <tr>
                  <td style="padding:16px 20px;">
                    <p style="margin:0;color:#e5e5e5;font-size:14px;line-height:1.7;">
                      📍 ${formatAddress(shippingAddress)}
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Track Order CTA -->
          <tr>
            <td style="background:#161616;padding:0 40px 36px;text-align:center;">
              <a href="${trackingUrl}"
                style="display:inline-block;background:linear-gradient(135deg,#c9a84c,#e8c96d);color:#0d0d0d;text-decoration:none;padding:14px 40px;border-radius:4px;font-size:14px;font-weight:700;letter-spacing:2px;text-transform:uppercase;">
                Track Your Order
              </a>
              <p style="margin:16px 0 0;color:#666;font-size:12px;">
                Or visit: <a href="${trackingUrl}" style="color:#c9a84c;text-decoration:none;">${trackingUrl}</a>
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#111111;border-radius:0 0 12px 12px;padding:32px 40px;text-align:center;border-top:1px solid #2a2a2a;">
              <p style="margin:0 0 8px;color:#c9a84c;font-size:16px;font-weight:700;letter-spacing:4px;text-transform:uppercase;">IMPERIO</p>
              <p style="margin:0 0 16px;color:#666;font-size:12px;line-height:1.8;">
                📧 support@imperio.com &nbsp;|&nbsp; 📞 +91 98765 43210<br/>
                123 Fashion Street, Chennai, Tamil Nadu – 600001, India
              </p>
              <p style="margin:0;color:#444;font-size:11px;line-height:1.7;">
                This is an automated order confirmation email. Please do not reply to this email.<br/>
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
}

// ─────────────────────────────────────────────────────────
// Admin Order Notification HTML Template
// ─────────────────────────────────────────────────────────

function buildAdminEmailHtml(payload: OrderEmailPayload): string {
  const {
    orderNumber,
    customerName,
    email,
    phone,
    items,
    total,
    paymentMethod,
    paymentStatus,
    shippingAddress,
    createdAt,
  } = payload;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>New Order – ${orderNumber}</title>
</head>
<body style="margin:0;padding:0;background-color:#f3f4f6;font-family:'Segoe UI',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f3f4f6;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="620" cellpadding="0" cellspacing="0" style="max-width:620px;width:100%;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">

          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#1e293b 0%,#0f172a 100%);padding:28px 36px;border-bottom:3px solid #c9a84c;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td>
                    <p style="margin:0 0 4px;font-size:11px;letter-spacing:3px;color:#94a3b8;text-transform:uppercase;">Imperio Admin</p>
                    <h1 style="margin:0;font-size:22px;color:#ffffff;font-weight:700;">🚨 New Order Received</h1>
                  </td>
                  <td align="right">
                    <span style="background:#c9a84c;color:#0f172a;padding:6px 14px;border-radius:20px;font-size:13px;font-weight:700;">${orderNumber}</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Alert Banner -->
          <tr>
            <td style="background:#fefce8;padding:14px 36px;border-bottom:1px solid #fef08a;">
              <p style="margin:0;color:#854d0e;font-size:13px;font-weight:600;">
                ⏱ Received at: ${formatDate(createdAt)} (IST) — Review and confirm the order promptly.
              </p>
            </td>
          </tr>

          <!-- Customer Details -->
          <tr>
            <td style="padding:28px 36px 20px;">
              <h2 style="margin:0 0 16px;font-size:13px;letter-spacing:2px;text-transform:uppercase;color:#6b7280;border-bottom:1px solid #e5e7eb;padding-bottom:10px;">Customer Information</h2>
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td width="140" style="padding:6px 0;color:#6b7280;font-size:13px;font-weight:600;">Name</td>
                  <td style="padding:6px 0;color:#111827;font-size:14px;font-weight:700;">${customerName}</td>
                </tr>
                <tr>
                  <td style="padding:6px 0;color:#6b7280;font-size:13px;font-weight:600;">Email</td>
                  <td style="padding:6px 0;"><a href="mailto:${email}" style="color:#2563eb;font-size:14px;text-decoration:none;">${email}</a></td>
                </tr>
                <tr>
                  <td style="padding:6px 0;color:#6b7280;font-size:13px;font-weight:600;">Phone</td>
                  <td style="padding:6px 0;"><a href="tel:${phone}" style="color:#2563eb;font-size:14px;text-decoration:none;">${phone}</a></td>
                </tr>
                <tr>
                  <td style="padding:6px 0;color:#6b7280;font-size:13px;font-weight:600;">Ship To</td>
                  <td style="padding:6px 0;color:#374151;font-size:14px;">${formatAddress(shippingAddress)}</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Payment Info -->
          <tr>
            <td style="padding:0 36px 20px;">
              <h2 style="margin:0 0 16px;font-size:13px;letter-spacing:2px;text-transform:uppercase;color:#6b7280;border-bottom:1px solid #e5e7eb;padding-bottom:10px;">Payment Details</h2>
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td width="140" style="padding:6px 0;color:#6b7280;font-size:13px;font-weight:600;">Method</td>
                  <td style="padding:6px 0;color:#374151;font-size:14px;">${paymentMethod}</td>
                </tr>
                <tr>
                  <td style="padding:6px 0;color:#6b7280;font-size:13px;font-weight:600;">Status</td>
                  <td style="padding:6px 0;">
                    <span style="display:inline-block;background:${paymentStatus === "Paid" ? "#dcfce7" : "#fef9c3"};color:${paymentStatus === "Paid" ? "#16a34a" : "#b45309"};padding:3px 12px;border-radius:20px;font-size:12px;font-weight:700;">${paymentStatus}</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:6px 0;color:#6b7280;font-size:13px;font-weight:600;">Order Total</td>
                  <td style="padding:6px 0;color:#c9a84c;font-size:18px;font-weight:800;">${formatCurrency(total)}</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Order Items -->
          <tr>
            <td style="padding:0 36px 28px;">
              <h2 style="margin:0 0 16px;font-size:13px;letter-spacing:2px;text-transform:uppercase;color:#6b7280;border-bottom:1px solid #e5e7eb;padding-bottom:10px;">Order Items</h2>
              <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;">
                <thead>
                  <tr style="background:#f9fafb;">
                    <th style="padding:10px 12px;text-align:left;color:#6b7280;font-size:11px;letter-spacing:1px;text-transform:uppercase;font-weight:600;">Product</th>
                    <th style="padding:10px 12px;text-align:center;color:#6b7280;font-size:11px;letter-spacing:1px;text-transform:uppercase;font-weight:600;">Qty</th>
                    <th style="padding:10px 12px;text-align:right;color:#6b7280;font-size:11px;letter-spacing:1px;text-transform:uppercase;font-weight:600;">Unit Price</th>
                    <th style="padding:10px 12px;text-align:right;color:#6b7280;font-size:11px;letter-spacing:1px;text-transform:uppercase;font-weight:600;">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  ${buildAdminProductRowsHtml(items)}
                </tbody>
                <tfoot>
                  <tr style="background:#f9fafb;">
                    <td colspan="3" style="padding:14px 12px;text-align:right;font-size:14px;font-weight:700;color:#111827;">Grand Total</td>
                    <td style="padding:14px 12px;text-align:right;font-size:16px;font-weight:800;color:#c9a84c;">${formatCurrency(total)}</td>
                  </tr>
                </tfoot>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f9fafb;padding:20px 36px;border-top:1px solid #e5e7eb;text-align:center;">
              <p style="margin:0;color:#9ca3af;font-size:12px;">
                Imperio Admin Dashboard • Automated Order Notification<br/>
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
}

// ─────────────────────────────────────────────────────────
// Exported Service Methods
// ─────────────────────────────────────────────────────────

/**
 * Sends a professional HTML order confirmation email to the customer.
 * Failures are logged but never thrown — they must NOT block order creation.
 */
export async function sendCustomerOrderConfirmation(
  payload: OrderEmailPayload
): Promise<void> {
  try {
    const transporter = getTransporter();
    const subject = `Order Confirmation - ${payload.orderNumber}`;

    await transporter.sendMail({
      from: `"Imperio" <${process.env.EMAIL_USER}>`,
      to: payload.email,
      subject,
      html: buildCustomerEmailHtml(payload),
    });

    console.log(
      `[email-service] Customer confirmation sent → ${payload.email} (${payload.orderNumber})`
    );
  } catch (err: unknown) {
    console.error(
      `[email-service] Failed to send customer confirmation for ${payload.orderNumber}:`,
      err instanceof Error ? err.message : err
    );
  }
}

/**
 * Sends a concise new-order alert to the admin email address.
 * Failures are logged but never thrown — they must NOT block order creation.
 */
export async function sendAdminOrderNotification(
  payload: OrderEmailPayload
): Promise<void> {
  const adminEmail = process.env.ADMIN_EMAIL;

  if (!adminEmail) {
    console.warn(
      "[email-service] ADMIN_EMAIL is not set — skipping admin notification."
    );
    return;
  }

  try {
    const transporter = getTransporter();
    const subject = `🚨 New Order Received - ${payload.orderNumber}`;

    await transporter.sendMail({
      from: `"Imperio Orders" <${process.env.EMAIL_USER}>`,
      to: adminEmail,
      subject,
      html: buildAdminEmailHtml(payload),
    });

    console.log(
      `[email-service] Admin notification sent → ${adminEmail} (${payload.orderNumber})`
    );
  } catch (err: unknown) {
    console.error(
      `[email-service] Failed to send admin notification for ${payload.orderNumber}:`,
      err instanceof Error ? err.message : err
    );
  }
}
