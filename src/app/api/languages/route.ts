import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const languages = await prisma.language.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      topics: {
        orderBy: { orderIndex: "asc" },
        select: { id: true, title: true, nativeTitle: true },
      },
    },
  });

  let completedByTopic = new Set<string>();
  if (user) {
    const passedRows = await prisma.studentProgress.findMany({
      where: { userId: user.id, testPassed: true },
      select: { topicId: true },
    });
    completedByTopic = new Set(passedRows.map((r) => r.topicId));
  }

  return NextResponse.json({
    languages: languages.map((lang) => {
      const totalTopics = lang.topics.length;
      const completedTopics = lang.topics.filter((t) =>
        completedByTopic.has(t.id)
      ).length;
      return {
        id: lang.id,
        slug: lang.slug,
        name: lang.name,
        nativeName: lang.nativeName,
        description: lang.description,
        accentGradient: lang.accentGradient,
        iconEmoji: lang.iconEmoji,
        speechLangCode: lang.speechLangCode,
        totalTopics,
        completedTopics,
      };
    }),
  });
}
