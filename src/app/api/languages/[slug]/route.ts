import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getLanguageTopicsForUser } from "@/lib/curriculum";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const language = await prisma.language.findUnique({
    where: { slug },
  });

  if (!language) {
    return NextResponse.json({ error: "Language not found" }, { status: 404 });
  }

  const topics = await getLanguageTopicsForUser(language.id, user?.id ?? null);

  return NextResponse.json({
    language,
    topics,
    isAuthenticated: Boolean(user),
  });
}
