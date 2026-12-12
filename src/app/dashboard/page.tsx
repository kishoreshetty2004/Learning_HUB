import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardList,
  Sparkles,
  Star,
} from "lucide-react";
import ChangePasswordCard from "@/components/ChangePasswordCard";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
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

  const totalStars = progressRows.reduce(
    (sum, p) =>
      sum + p.speakingStars + (p.testPassed ? 3 : p.lessonDone ? 1 : 0),
    0
  );
  const totalTestsPassed = progressRows.filter((p) => p.testPassed).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      {/* Student Profile Banner */}
      <div className="kid-card p-7 sm:p-8 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white border-0 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-3xl bg-white/20 backdrop-blur-md border-2 border-white/40 flex items-center justify-center text-5xl shadow-lg">
              {user.avatarEmoji}
            </div>
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider bg-white/20 px-3 py-1 rounded-full">
                <span>Student ID: {user.studentCode}</span>
                <span>•</span>
                <span>{user.gradeLevel}</span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold mt-2">
                Welcome, {user.displayName}!
              </h1>
              <p className="text-white/90 font-semibold text-sm mt-0.5">
                Username: @{user.username} — All lessons and mock tests are
                saved privately to your account.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 shrink-0">
            <div className="rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 px-5 py-3 text-center">
              <div className="text-xs font-extrabold uppercase text-amber-200 flex items-center justify-center gap-1">
                <Star className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
                Total Stars
              </div>
              <div className="font-display text-3xl font-bold mt-1">
                {totalStars}
              </div>
            </div>

            <div className="rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 px-5 py-3 text-center">
              <div className="text-xs font-extrabold uppercase text-emerald-200 flex items-center justify-center gap-1">
                <Award className="w-3.5 h-3.5" />
                Levels Passed
              </div>
              <div className="font-display text-3xl font-bold mt-1">
                {totalTestsPassed}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 5 Language Progress Bars */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-indigo-950 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-orange-500" />
            Your 5-Language School Progress
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {languages.map((lang) => {
            const total = lang.topics.length;
            let lessonsDone = 0;
            let testsPassed = 0;
            let nextTopic = lang.topics[0];

            for (const topic of lang.topics) {
              const p = progressMap.get(topic.id);
              if (p?.lessonDone) lessonsDone += 1;
              if (p?.testPassed) {
                testsPassed += 1;
              } else if (
                nextTopic === lang.topics[0] &&
                progressMap.get(lang.topics[0].id)?.testPassed
              ) {
                nextTopic = topic;
              }
            }
            // Pick first topic not yet passed
            const firstUnpassed = lang.topics.find(
              (t) => !progressMap.get(t.id)?.testPassed
            );
            if (firstUnpassed) nextTopic = firstUnpassed;

            const pct =
              total > 0 ? Math.round((testsPassed / total) * 100) : 0;

            return (
              <div key={lang.id} className="kid-card p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="text-3xl">{lang.iconEmoji}</span>
                      <div>
                        <h3 className="font-display text-xl font-bold text-indigo-950">
                          {lang.name}
                        </h3>
                        <div className="text-xs font-bold text-pink-600">
                          {lang.nativeName}
                        </div>
                      </div>
                    </div>
                    <span className="font-display text-xl font-bold text-indigo-700">
                      {pct}%
                    </span>
                  </div>

                  <div className="mt-4">
                    <div className="h-3.5 rounded-full bg-indigo-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${lang.accentGradient} transition-all duration-500`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="mt-2 flex justify-between text-xs font-bold text-indigo-900/70">
                      <span>{lessonsDone} Lessons Done</span>
                      <span>
                        {testsPassed}/{total} Tests Passed
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-indigo-100 flex items-center justify-between gap-2">
                  <Link
                    href={`/languages/${lang.slug}`}
                    className="text-sm font-extrabold text-indigo-700 hover:text-pink-600"
                  >
                    View Roadmap
                  </Link>
                  {nextTopic ? (
                    <Link
                      href={`/learn/${lang.slug}/${nextTopic.id}`}
                      className="inline-flex items-center gap-1.5 text-xs font-extrabold bg-indigo-50 hover:bg-indigo-100 text-indigo-800 px-3.5 py-2 rounded-xl transition-colors"
                    >
                      Continue Level {nextTopic.orderIndex}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Mock Test Results History Table */}
      <section className="kid-card p-6 sm:p-8">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display text-2xl font-bold text-indigo-950 flex items-center gap-2">
            <ClipboardList className="w-6 h-6 text-emerald-600" />
            Mock Test Results History
          </h2>
          <span className="text-xs font-extrabold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
            {attempts.length} Total Attempts
          </span>
        </div>

        {attempts.length === 0 ? (
          <div className="rounded-2xl bg-amber-50/80 border-2 border-dashed border-amber-300 p-8 text-center">
            <div className="text-4xl mb-2">📝</div>
            <h3 className="font-display text-xl font-bold text-indigo-950">
              No Mock Tests Taken Yet!
            </h3>
            <p className="text-sm font-semibold text-indigo-900/75 mt-1 max-w-md mx-auto">
              Open your first lesson (like Hindi Varnamala), click &ldquo;Mark Topic
              Complete&rdquo;, and take the Mock Test to see your scores here.
            </p>
            <Link
              href="/languages/hindi"
              className="btn-3d-orange text-sm mt-4 inline-flex"
            >
              Start Hindi Level 1
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-indigo-100 text-xs font-extrabold uppercase tracking-wider text-indigo-500">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Language</th>
                  <th className="py-3 px-4">Topic</th>
                  <th className="py-3 px-4">Score</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-indigo-50 text-sm font-bold text-indigo-950">
                {attempts.map((a) => (
                  <tr key={a.id} className="hover:bg-indigo-50/40">
                    <td className="py-3.5 px-4 text-xs text-indigo-900/70 whitespace-nowrap">
                      {new Date(a.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        <span>{a.topic.language.iconEmoji}</span>
                        <span>{a.topic.language.name}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div>{a.topic.title}</div>
                      <div className="text-xs text-pink-600">
                        {a.topic.nativeTitle}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="font-display text-base">
                        {a.score}/{a.totalQuestions}
                      </span>{" "}
                      <span className="text-xs text-indigo-600">
                        ({a.percentage}%)
                      </span>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {a.passed ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Passed
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-800">
                          Keep Practicing
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <Link
                        href={`/test/${a.topic.id}`}
                        className="text-xs font-extrabold text-indigo-700 hover:underline"
                      >
                        Retake
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Change Password Card */}
      <ChangePasswordCard />
    </div>
  );
}
