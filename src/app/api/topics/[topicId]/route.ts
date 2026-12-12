import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { isTopicUnlockedForUser } from "@/lib/curriculum";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ topicId: string }> }
) {
  const { topicId } = await context.params;
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const topic = await prisma.topic.findUnique({
    where: { id: topicId },
    include: {
      language: true,
      flashcards: { orderBy: { sortOrder: "asc" } },
      _count: { select: { questions: true } },
    },
  });

  if (!topic) {
    return NextResponse.json({ error: "Topic not found" }, { status: 404 });
  }

  const unlocked = await isTopicUnlockedForUser(topic.id, user?.id ?? null);
  if (!unlocked) {
    return NextResponse.json(
      {
        error:
          "This topic is locked! Complete the previous lesson and pass its Mock Test first.",
      },
      { status: 403 }
    );
  }

  const progress = user
    ? await prisma.studentProgress.findUnique({
        where: { userId_topicId: { userId: user.id, topicId: topic.id } },
      })
    : null;

  return NextResponse.json({
    topic: {
      id: topic.id,
      moduleCategory: topic.moduleCategory,
      title: topic.title,
      nativeTitle: topic.nativeTitle,
      subtitle: topic.subtitle,
      orderIndex: topic.orderIndex,
      videoUrl: topic.videoUrl,
      videoSummary: topic.videoSummary,
      passingScore: topic.passingScore,
      questionCount: topic._count.questions,
      language: topic.language,
      flashcards: topic.flashcards,
    },
    progress,
    isAuthenticated: Boolean(user),
  });
}
