import nodemailer from "nodemailer";

const enabled = process.env.EMAIL_ENABLED === "true";

const transporter = enabled
  ? nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT ?? 587),
      secure: process.env.EMAIL_PORT === "465",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    })
  : null;

const FROM = process.env.EMAIL_FROM ?? '"Black 42" <black42@black42.eu>';

export async function sendMail(options: {
  to: string;
  subject: string;
  text: string;
}): Promise<void> {
  if (!transporter) {
    console.log("[mailer] EMAIL_ENABLED=false — skipping send:");
    console.log(`  To:      ${options.to}`);
    console.log(`  Subject: ${options.subject}`);
    console.log(`  Body:\n${options.text}`);
    return;
  }

  try {
    await transporter.sendMail({ from: FROM, ...options });
  } catch (err) {
    console.error("[mailer] send failed:", err);
  }
}
