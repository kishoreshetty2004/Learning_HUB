import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { isTopicUnlockedForUser } from "@/lib/curriculum";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ topicId: string }> }
) {
  const { topicId } = await context.params;
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please log in to submit your test." },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const submittedAnswers = (body.answers ?? {}) as Record<string, string>;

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
        { error: "This topic is locked." },
        { status: 403 }
      );
    }

    const progress = await prisma.studentProgress.findUnique({
      where: { userId_topicId: { userId: user.id, topicId: topic.id } },
    });
    if (!progress?.lessonDone) {
      return NextResponse.json(
        { error: "Complete the topic lesson before submitting its test." },
        { status: 403 }
      );
    }

    let score = 0;
    const review = topic.questions.map((q) => {
      const chosen = String(submittedAnswers[q.id] ?? "");
      const isCorrect = chosen === q.correctOption;
      if (isCorrect) score += 1;
      return {
        questionId: q.id,
        promptNative: q.promptNative,
        promptEnglish: q.promptEnglish,
        chosenOption: chosen,
        correctOption: q.correctOption,
        isCorrect,
        explanation: q.explanation,
      };
    });

    const totalQuestions = topic.questions.length;
    const percentage =
      totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
    const passed = percentage >= topic.passingScore;

    const attempt = await prisma.mockTestAttempt.create({
      data: {
        userId: user.id,
        topicId: topic.id,
        score,
        totalQuestions,
        percentage,
        passed,
        answersJson: JSON.stringify(submittedAnswers),
      },
    });

    if (passed) {
      await prisma.studentProgress.upsert({
        where: { userId_topicId: { userId: user.id, topicId: topic.id } },
        update: { testPassed: true, completedAt: new Date() },
        create: {
          userId: user.id,
          topicId: topic.id,
          lessonDone: true,
          testPassed: true,
          completedAt: new Date(),
        },
      });
    }

    const nextTopic = await prisma.topic.findUnique({
      where: {
        languageId_orderIndex: {
          languageId: topic.languageId,
          orderIndex: topic.orderIndex + 1,
        },
      },
      select: { id: true, title: true, nativeTitle: true },
    });

    return NextResponse.json({
      attemptId: attempt.id,
      score,
      totalQuestions,
      percentage,
      passed,
      passingScore: topic.passingScore,
      review,
      nextTopic: passed ? nextTopic : null,
    });
  } catch (error) {
    console.error("Submit test error:", error);
    return NextResponse.json(
      { error: "Could not grade mock test." },
      { status: 500 }
    );
  }
}
