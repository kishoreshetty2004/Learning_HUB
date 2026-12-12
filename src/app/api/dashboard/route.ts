import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [languages, progressRows, attempts] = await Promise.all([
    prisma.language.findMany({
      orderBy: { sortOrder: "asc" },
      include: {
        topics: {
          orderBy: { orderIndex: "asc" },
          select: { id: true, title: true, orderIndex: true },
        },
      },
    }),
    prisma.studentProgress.findMany({
      where: { userId: user.id },
    }),
    prisma.mockTestAttempt.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      include: {
        topic: {
          select: {
            id: true,
            title: true,
            nativeTitle: true,
            language: { select: { slug: true, name: true, iconEmoji: true } },
          },
        },
      },
    }),
  ]);

  const progressMap = new Map(progressRows.map((p) => [p.topicId, p]));

  const languageStats = languages.map((lang) => {
    const totalTopics = lang.topics.length;
    let lessonsDone = 0;
    let testsPassed = 0;
    let nextTopicId: string | null = null;

    for (const topic of lang.topics) {
      const p = progressMap.get(topic.id);
      if (p?.lessonDone) lessonsDone += 1;
      if (p?.testPassed) {
        testsPassed += 1;
      } else if (!nextTopicId) {
        nextTopicId = topic.id;
      }
    }

    const percent =
      totalTopics > 0 ? Math.round((testsPassed / totalTopics) * 100) : 0;

    return {
      id: lang.id,
      slug: lang.slug,
      name: lang.name,
      nativeName: lang.nativeName,
      iconEmoji: lang.iconEmoji,
      accentGradient: lang.accentGradient,
      totalTopics,
      lessonsDone,
      testsPassed,
      percent,
      nextTopicId: nextTopicId ?? lang.topics[0]?.id ?? null,
    };
  });

  const totalStars = progressRows.reduce(
    (sum, p) => sum + p.speakingStars + (p.testPassed ? 3 : p.lessonDone ? 1 : 0),
    0
  );

  return NextResponse.json({
    student: user,
    totalStars,
    languageStats,
    attempts: attempts.map((a) => ({
      id: a.id,
      score: a.score,
      totalQuestions: a.totalQuestions,
      percentage: a.percentage,
      passed: a.passed,
      createdAt: a.createdAt,
      topicId: a.topic.id,
      topicTitle: a.topic.title,
      topicNativeTitle: a.topic.nativeTitle,
      languageSlug: a.topic.language.slug,
      languageName: a.topic.language.name,
      languageEmoji: a.topic.language.iconEmoji,
    })),
  });
}
