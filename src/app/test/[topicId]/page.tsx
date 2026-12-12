import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { isTopicUnlockedForUser } from "@/lib/curriculum";
import MockTestRunner from "@/components/MockTestRunner";
import { Lock } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function TopicMockTestPage({
  params,
}: {
  params: Promise<{ topicId: string }>;
}) {
  const { topicId } = await params;
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const topic = await prisma.topic.findUnique({
    where: { id: topicId },
    include: {
      language: true,
      questions: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!topic) {
    notFound();
  }

  const unlocked = await isTopicUnlockedForUser(topic.id, user.id);
  const progress = await prisma.studentProgress.findUnique({
    where: { userId_topicId: { userId: user.id, topicId: topic.id } },
  });

  if (!unlocked || !progress?.lessonDone) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="kid-card p-8 border-2 border-amber-200 space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-amber-100 text-amber-700 mx-auto flex items-center justify-center">
            <Lock className="w-8 h-8" />
          </div>
          <h1 className="font-display text-2xl font-bold text-indigo-950">
            Complete the Lesson First!
          </h1>
          <p className="text-sm font-semibold text-indigo-900/75">
            Open the &ldquo;{topic.title}&rdquo; lesson and click{" "}
            <strong>Mark Topic Complete</strong> to unlock this Mock Test.
          </p>
          <div className="pt-2">
            <Link
              href={`/learn/${topic.language.slug}/${topic.id}`}
              className="btn-3d-orange text-sm"
            >
              Go to Lesson
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <MockTestRunner
      topicId={topic.id}
      topicTitle={topic.title}
      topicNativeTitle={topic.nativeTitle}
      languageSlug={topic.language.slug}
      languageName={topic.language.name}
      speechLangCode={topic.language.speechLangCode}
      questions={topic.questions.map((q) => ({
        id: q.id,
        questionType: q.questionType,
        promptNative: q.promptNative,
        promptEnglish: q.promptEnglish,
        options: JSON.parse(q.optionsJson) as string[],
      }))}
    />
  );
}
