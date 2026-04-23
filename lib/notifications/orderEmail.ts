import { getDb } from "@/lib/db";
import { newId } from "@/lib/tokens";
import { sendEmail } from "./email";

type OrderEmailParams = {
  orderId: string | null;
  to: string;
  subject: string;
  html: string;
};

function providerName() {
  return (process.env.EMAIL_PROVIDER?.trim() || "console").toLowerCase();
}

export async function sendOrderEmail(params: OrderEmailParams) {
  const db = getDb();
  const now = new Date().toISOString();
  const provider = providerName();

  try {
    await sendEmail({ to: params.to, subject: params.subject, html: params.html });
    db.prepare(
      "INSERT INTO notifications (id, order_id, channel, recipient, subject, provider, status, error, created_at) VALUES (?, ?, 'email', ?, ?, ?, 'sent', NULL, ?)",
    ).run(newId("ntf"), params.orderId, params.to, params.subject, provider, now);
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    db.prepare(
      "INSERT INTO notifications (id, order_id, channel, recipient, subject, provider, status, error, created_at) VALUES (?, ?, 'email', ?, ?, ?, 'failed', ?, ?)",
    ).run(newId("ntf"), params.orderId, params.to, params.subject, provider, message, now);
  }
}

