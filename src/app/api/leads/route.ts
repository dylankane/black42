import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, companyName, companyUrl, interest, message, budgetRange, timeline, source, sessionId } = body;

    if (!name || !email || !interest) {
      return NextResponse.json({ error: "name, email and interest are required" }, { status: 400 });
    }

    const lead = await prisma.lead.create({
      data: {
        name,
        email,
        companyName:  companyName  || null,
        companyUrl:   companyUrl   || null,
        interest,
        message:      message      || null,
        budgetRange:  budgetRange  || null,
        timeline:     timeline     || null,
        source:       source       || "form",
        sessionId:    sessionId    || null,
      },
    });

    return NextResponse.json({ success: true, id: lead.id });
  } catch (err) {
    console.error("[leads]", err);
    return NextResponse.json({ error: "failed to save lead" }, { status: 500 });
  }
}
