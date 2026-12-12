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
    return NextResponse.json(
      { error: "Please log in to take the Mock Test." },
      { status: 401 }
    );
  }

  const topic = await prisma.topic.findUnique({
    where: { id: topicId },
    include: {
      language: true,
      questions: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!topic) {
    return NextResponse.json({ error: "Topic not found" }, { status: 404 });
  }

  const unlocked = await isTopicUnlockedForUser(topic.id, user.id);
  if (!unlocked) {
    return NextResponse.json(
      { error: "This topic is still locked." },
      { status: 403 }
    );
  }

  const progress = await prisma.studentProgress.findUnique({
    where: { userId_topicId: { userId: user.id, topicId: topic.id } },
  });

  if (!progress?.lessonDone) {
    return NextResponse.json(
      {
        error:
          "Please click 'Mark Topic Complete' in the lesson workspace before starting the Mock Test!",
      },
      { status: 403 }
    );
  }

  return NextResponse.json({
    topic: {
      id: topic.id,
      title: topic.title,
      nativeTitle: topic.nativeTitle,
      passingScore: topic.passingScore,
      language: {
        slug: topic.language.slug,
        name: topic.language.name,
        nativeName: topic.language.nativeName,
        speechLangCode: topic.language.speechLangCode,
      },
    },
    questions: topic.questions.map((q) => ({
      id: q.id,
      questionType: q.questionType,
      promptNative: q.promptNative,
      promptEnglish: q.promptEnglish,
      options: JSON.parse(q.optionsJson) as string[],
      sortOrder: q.sortOrder,
    })),
  });
}
