import { HttpError } from "@/server/http";

/**
 * Sends one email through Resend. Without RESEND_API_KEY the message is printed to the
 * server console instead (development only), so sign-up still works on a laptop.
 */
export async function sendEmail(message: { to: string; subject: string; html: string; text: string }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    if (process.env.NODE_ENV === "production") throw new HttpError(503, "Email is not set up on this server yet.");
    console.log(`\n[email not sent: RESEND_API_KEY is missing]\nTo: ${message.to}\nSubject: ${message.subject}\n${message.text}\n`);
    return;
  }
  const from = process.env.EMAIL_FROM || "PeerBuild <onboarding@resend.dev>";
  const base = process.env.RESEND_API_URL || "https://api.resend.com";
  let response: Response;
  try {
    response = await fetch(`${base}/emails`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [message.to], subject: message.subject, html: message.html, text: message.text }),
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new HttpError(502, "The email service did not answer. Try again in a minute.");
  }
  if (!response.ok) {
    console.error("Resend refused the email:", response.status, await response.text().catch(() => ""));
    throw new HttpError(502, "We couldn't send the email. Try again in a minute.");
  }
}
