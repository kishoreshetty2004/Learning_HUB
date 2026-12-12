import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { isTopicUnlockedForUser } from "@/lib/curriculum";
import SplitLearningWorkspace from "@/components/SplitLearningWorkspace";
import { Lock } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function LearnTopicPage({
  params,
}: {
  params: Promise<{ slug: string; topicId: string }>;
}) {
  const { slug, topicId } = await params;
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const topic = await prisma.topic.findUnique({
    where: { id: topicId },
    include: {
      language: true,
      flashcards: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!topic || topic.language.slug !== slug) {
    notFound();
  }

  const unlocked = await isTopicUnlockedForUser(topic.id, user?.id ?? null);
  if (!unlocked) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="kid-card p-8 border-2 border-amber-200 space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-amber-100 text-amber-700 mx-auto flex items-center justify-center">
            <Lock className="w-8 h-8" />
          </div>
          <h1 className="font-display text-2xl font-bold text-indigo-950">
            Level {topic.orderIndex} is Locked!
          </h1>
          <p className="text-sm font-semibold text-indigo-900/75">
            {user
              ? `Complete Level ${topic.orderIndex - 1} and pass its Mock Test to unlock "${topic.title}".`
              : "Log in or sign up and pass the previous level to unlock this topic!"}
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link
              href={`/languages/${slug}`}
              className="btn-3d-indigo text-sm"
            >
              Back to {topic.language.name} Roadmap
            </Link>
            {!user ? (
              <Link href="/login" className="btn-3d-orange text-sm">
                Student Login
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  const progress = user
    ? await prisma.studentProgress.findUnique({
        where: { userId_topicId: { userId: user.id, topicId: topic.id } },
      })
    : null;

  return (
    <SplitLearningWorkspace
      topic={{
        id: topic.id,
        title: topic.title,
        nativeTitle: topic.nativeTitle,
        subtitle: topic.subtitle,
        orderIndex: topic.orderIndex,
        videoUrl: topic.videoUrl,
        videoSummary: topic.videoSummary,
        language: {
          slug: topic.language.slug,
          name: topic.language.name,
          nativeName: topic.language.nativeName,
          speechLangCode: topic.language.speechLangCode,
          accentGradient: topic.language.accentGradient,
          iconEmoji: topic.language.iconEmoji,
        },
        flashcards: topic.flashcards,
      }}
      initialLessonDone={progress?.lessonDone ?? false}
      initialTestPassed={progress?.testPassed ?? false}
      initialSpeakingStars={progress?.speakingStars ?? 0}
      isAuthenticated={Boolean(user)}
    />
  );
}
