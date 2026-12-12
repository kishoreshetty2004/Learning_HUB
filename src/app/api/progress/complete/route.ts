import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { isTopicUnlockedForUser } from "@/lib/curriculum";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please log in or sign up to save your progress!" },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const topicId = String(body.topicId ?? "");
    const focusScore =
      typeof body.focusScore === "number"
        ? Math.max(0, Math.min(100, Math.round(body.focusScore)))
        : null;
    const speakingStars =
      typeof body.speakingStars === "number"
        ? Math.max(0, Math.min(3, Math.round(body.speakingStars)))
        : 0;

    if (!topicId) {
      return NextResponse.json(
        { error: "topicId is required" },
        { status: 400 }
      );
    }

    const unlocked = await isTopicUnlockedForUser(topicId, user.id);
    if (!unlocked) {
      return NextResponse.json(
        { error: "Complete the previous topic first." },
        { status: 403 }
      );
    }

    const existing = await prisma.studentProgress.findUnique({
      where: { userId_topicId: { userId: user.id, topicId } },
    });

    const progress = await prisma.studentProgress.upsert({
      where: { userId_topicId: { userId: user.id, topicId } },
      update: {
        lessonDone: true,
        focusScore: focusScore ?? existing?.focusScore ?? null,
        speakingStars: Math.max(speakingStars, existing?.speakingStars ?? 0),
        completedAt: existing?.completedAt ?? new Date(),
      },
      create: {
        userId: user.id,
        topicId,
        lessonDone: true,
        testPassed: false,
        focusScore,
        speakingStars,
        completedAt: new Date(),
      },
    });

    return NextResponse.json({ ok: true, progress });
  } catch (error) {
    console.error("Complete progress error:", error);
    return NextResponse.json(
      { error: "Could not save progress" },
      { status: 500 }
    );
  }
}
