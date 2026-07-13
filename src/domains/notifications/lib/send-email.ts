import { logger } from "@/infra/logging/logger";

export type EmailPayload = {
  to: string;
  subject: string;
  html: string;
};

/**
 * Send an email.
 *
 * MVP: logs to console. To use a real provider (Resend, SendGrid, etc.),
 * replace the implementation here. The function signature stays the same.
 */
export async function sendEmail(payload: EmailPayload): Promise<void> {
  const { to, subject } = payload;

  if (process.env.NODE_ENV === "development") {
    logger.info("Email skipped (dev mode)", {
      to,
      subject,
      htmlLength: payload.html.length,
    });
    return;
  }

  logger.info("Sending email", { to, subject });

  // TODO: Integrate with Resend / SendGrid / SMTP
  // Example with Resend:
  // await fetch('https://api.resend.com/emails', {
  //   method: 'POST',
  //   headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ from: 'noreply@zuturno.com', to, subject, html: payload.html }),
  // });
}
