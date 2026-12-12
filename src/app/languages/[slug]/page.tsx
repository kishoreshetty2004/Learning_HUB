import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getLanguageTopicsForUser } from "@/lib/curriculum";
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  Lock,
  PlayCircle,
  Star,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function LanguageRoadmapPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const language = await prisma.language.findUnique({
    where: { slug },
  });

  if (!language) {
    notFound();
  }

  const topics = await getLanguageTopicsForUser(language.id, user?.id ?? null);
  const passedCount = topics.filter((t) => t.testPassed).length;
  const pct =
    topics.length > 0 ? Math.round((passedCount / topics.length) * 100) : 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm font-extrabold text-indigo-700 hover:text-pink-600 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to All 5 Languages
      </Link>

      {/* Header Banner */}
      <div
        className={`rounded-3xl bg-gradient-to-r ${language.accentGradient} text-white p-7 sm:p-9 shadow-xl mb-8`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-sm font-extrabold uppercase tracking-wider text-white/90">
              School Curriculum Roadmap (Basic to Pro)
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold mt-1 flex items-center gap-3">
              <span>{language.iconEmoji}</span>
              <span>
                {language.name} ({language.nativeName})
              </span>
            </h1>
            <p className="text-white/90 font-semibold mt-2 max-w-2xl">
              {language.description}
            </p>
          </div>

          <div className="rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 px-5 py-4 text-center min-w-[160px]">
            <div className="text-xs font-extrabold uppercase tracking-wider">
              Progress
            </div>
            <div className="font-display text-3xl font-bold mt-0.5">{pct}%</div>
            <div className="text-xs font-bold text-white/90">
              {passedCount} of {topics.length} levels passed
            </div>
          </div>
        </div>
      </div>

      {!user ? (
        <div className="mb-6 rounded-2xl bg-amber-50 border-2 border-amber-300 px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-sm font-bold text-amber-950">
            👋 Preview mode: Level 1 is open to try! Sign up or log in to save
            your progress, take Mock Tests, and unlock Levels 2–{topics.length}.
          </p>
          <div className="flex gap-2 shrink-0">
            <Link href="/login" className="btn-3d-white text-xs py-2 px-4">
              Login
            </Link>
            <Link href="/signup" className="btn-3d-orange text-xs py-2 px-4">
              Sign Up Free
            </Link>
          </div>
        </div>
      ) : null}

      {/* Sequential Topic Tree */}
      <div className="space-y-5">
        {topics.map((topic) => (
          <div
            key={topic.id}
            className={`kid-card p-6 border-2 ${
              topic.testPassed
                ? "border-emerald-300 bg-emerald-50/40"
                : topic.unlocked
                ? "border-indigo-200"
                : "border-slate-200 bg-slate-50/75 opacity-80"
            }`}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center font-display font-bold text-xl shrink-0 shadow-sm ${
                    topic.testPassed
                      ? "bg-emerald-500 text-white"
                      : topic.unlocked
                      ? "bg-gradient-to-br from-orange-500 to-pink-500 text-white"
                      : "bg-slate-200 text-slate-500"
                  }`}
                >
                  {topic.testPassed ? (
                    <CheckCircle2 className="w-6 h-6" />
                  ) : topic.unlocked ? (
                    topic.orderIndex
                  ) : (
                    <Lock className="w-5 h-5" />
                  )}
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                      Level {topic.orderIndex} • {topic.moduleCategory}
                    </span>
                    {topic.bestScorePercent !== null ? (
                      <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 inline-flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                        Best Test: {topic.bestScorePercent}%
                      </span>
                    ) : null}
                  </div>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-indigo-950 mt-1">
                    {topic.title}{" "}
                    <span className="text-pink-600 text-lg">
                      ({topic.nativeTitle})
                    </span>
                  </h2>
                  <p className="text-sm font-semibold text-indigo-900/75 mt-1">
                    {topic.subtitle}
                  </p>
                  <div className="mt-2 text-xs font-bold text-indigo-600 flex flex-wrap gap-3">
                    <span>🎴 {topic.flashcardCount} Bilingual Cards</span>
                    <span>📝 {topic.questionCount} Mock Test Questions</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                {topic.unlocked ? (
                  <>
                    <Link
                      href={`/learn/${language.slug}/${topic.id}`}
                      className="btn-3d-indigo text-sm py-2.5 px-5"
                    >
                      <PlayCircle className="w-4 h-4" />
                      {topic.lessonDone ? "Review Lesson" : "Start Lesson"}
                    </Link>

                    {user && topic.lessonDone ? (
                      <Link
                        href={`/test/${topic.id}`}
                        className="btn-3d-emerald text-sm py-2.5 px-5"
                      >
                        <ClipboardCheck className="w-4 h-4" />
                        {topic.testPassed ? "Retake Test" : "Take Mock Test"}
                      </Link>
                    ) : (
                      <span className="text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-3 py-2 rounded-xl">
                        {user
                          ? "Complete lesson to unlock Mock Test"
                          : "Login to unlock Mock Test"}
                      </span>
                    )}
                  </>
                ) : (
                  <div className="inline-flex items-center gap-2 text-xs font-extrabold text-slate-600 bg-slate-200/80 px-4 py-2.5 rounded-2xl">
                    <Lock className="w-4 h-4" />
                    Pass Level {topic.orderIndex - 1} Mock Test to Unlock
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
