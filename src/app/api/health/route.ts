import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const languageCount = await prisma.language.count();
    return NextResponse.json({ ok: true, languageCount });
  } catch (error) {
    console.error("Health check error:", error);
    return NextResponse.json(
      { ok: false, error: "Database connection failed" },
      { status: 500 }
    );
  }
}
