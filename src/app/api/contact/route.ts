import { NextRequest, NextResponse } from "next/server";
import { sendMail } from "@/lib/email/mailer";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const { name, email, message } = await req.json();

  if (!name?.trim() || !email?.trim() || !message?.trim()) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  await sendMail({
    to: "black42@black42.eu",
    subject: `Contact Form — ${name}`,
    text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
  });

  return NextResponse.json({ ok: true });
}
