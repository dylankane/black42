import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get("sessionId");
  if (!sessionId) return NextResponse.json([]);

  const logs = await prisma.chatLog.findMany({
    where: { sessionId },
    orderBy: { timestamp: "asc" },
    take: 20,
  });

  return NextResponse.json(
    logs.map((log) => ({ id: log.id, role: log.role, message: log.message }))
  );
}

export async function POST(req: NextRequest) {
  const { sessionId, message } = await req.json();
  if (!sessionId || !message) return NextResponse.json({}, { status: 400 });

  // Only save if this session has no messages yet (prevent duplicate greetings)
  const existing = await prisma.chatLog.count({ where: { sessionId } });
  if (existing > 0) return NextResponse.json({});

  await prisma.chatLog.create({
    data: { sessionId, role: "assistant", message },
  });

  return NextResponse.json({});
}
