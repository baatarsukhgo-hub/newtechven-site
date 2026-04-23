import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";

type EmailMessage = {
  to: string;
  subject: string;
  html: string;
  text?: string;
};

function getBaseUrl() {
  return process.env.PUBLIC_BASE_URL?.trim() || "http://localhost:3000";
}

function getFrom() {
  return process.env.EMAIL_FROM?.trim() || "no-reply@example.com";
}

async function sendConsole(message: EmailMessage) {
  const record = {
    at: new Date().toISOString(),
    from: getFrom(),
    ...message,
  };

  const outboxDir = path.join(process.cwd(), "data");
  const outboxPath = path.join(outboxDir, "outbox.ndjson");
  await mkdir(outboxDir, { recursive: true });
  await appendFile(outboxPath, JSON.stringify(record) + "\n", { encoding: "utf8" });
}

async function sendResend(message: EmailMessage) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) throw new Error("RESEND_API_KEY is missing");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${apiKey}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      from: getFrom(),
      to: message.to,
      subject: message.subject,
      html: message.html,
      text: message.text,
    }),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(`Resend error: ${response.status} ${text}`);
  }
}

export async function sendEmail(message: EmailMessage) {
  const provider = (process.env.EMAIL_PROVIDER?.trim() || "console").toLowerCase();
  if (provider === "resend") return sendResend(message);
  return sendConsole(message);
}

export function publicLink(pathname: string) {
  const base = getBaseUrl().replace(/\/$/, "");
  const pathPart = pathname.startsWith("/") ? pathname : "/" + pathname;
  return base + pathPart;
}

