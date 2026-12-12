"use client";

import Link from "next/link";
import { useState } from "react";
import confetti from "canvas-confetti";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  RotateCcw,
  Volume2,
  XCircle,
} from "lucide-react";
import { speakText } from "@/lib/speech";

interface QuizQuestion {
  id: string;
  questionType: string;
  promptNative: string;
  promptEnglish: string;
  options: string[];
}

interface ReviewItem {
  questionId: string;
  promptNative: string;
  promptEnglish: string;
  chosenOption: string;
  correctOption: string;
  isCorrect: boolean;
  explanation: string;
}

interface GradeResult {
  score: number;
  totalQuestions: number;
  percentage: number;
  passed: boolean;
  passingScore: number;
  review: ReviewItem[];
  nextTopic: { id: string; title: string; nativeTitle: string } | null;
}

export default function MockTestRunner({
  topicId,
  topicTitle,
  topicNativeTitle,
  languageSlug,
  languageName,
  speechLangCode,
  questions,
}: {
  topicId: string;
  topicTitle: string;
  topicNativeTitle: string;
  languageSlug: string;
  languageName: string;
  speechLangCode: string;
  questions: QuizQuestion[];
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GradeResult | null>(null);

  const answeredCount = Object.keys(answers).length;

  async function handleSubmit() {
    setError(null);
    if (answeredCount < questions.length) {
      setError("Please answer all questions before submitting your Mock Test!");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/tests/${topicId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not grade test.");
        return;
      }
      setResult(data);
      if (data.passed) {
        confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
      }
    } catch {
      setError("Network error while submitting test.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleRetry() {
    setAnswers({});
    setResult(null);
    setError(null);
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <Link
        href={`/languages/${languageSlug}`}
        className="inline-flex items-center gap-2 text-sm font-extrabold text-indigo-700 hover:text-pink-600"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to {languageName} Roadmap
      </Link>

      <div className="kid-card p-6 sm:p-8 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 text-white border-0 shadow-xl">
        <span className="text-xs font-extrabold uppercase tracking-wider bg-white/20 px-3 py-1 rounded-full">
          {languageName} Mock Test
        </span>
        <h1 className="font-display text-3xl font-bold mt-2">{topicTitle}</h1>
        <p className="text-white/90 font-semibold text-sm mt-1">
          {topicNativeTitle} • Score 60% or higher to unlock the next level!
        </p>
      </div>

      {result ? (
        <div className="space-y-6 animate-pop-in">
          <div
            className={`kid-card p-8 border-2 text-center ${
              result.passed
                ? "border-emerald-300 bg-gradient-to-br from-emerald-50 to-teal-50"
                : "border-amber-300 bg-gradient-to-br from-amber-50 to-orange-50"
            }`}
          >
            <div className="text-5xl mb-3">{result.passed ? "🏆" : "💪"}</div>
            <h2 className="font-display text-3xl font-bold text-indigo-950">
              {result.passed
                ? "Congratulations! You Passed!"
                : "Good Try! Practice & Retry!"}
            </h2>
            <p className="text-lg font-extrabold text-indigo-800 mt-2">
              Your Score: {result.score} / {result.totalQuestions} (
              {result.percentage}%)
            </p>
            <p className="text-sm font-semibold text-indigo-900/75 mt-1">
              {result.passed
                ? "Your score is saved to your Student ID and the next level is unlocked!"
                : `You need ${result.passingScore}% to pass. Review the explanations below and try again!`}
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={handleRetry}
                className="btn-3d-white text-sm"
              >
                <RotateCcw className="w-4 h-4" />
                Retake Test
              </button>

              {result.nextTopic ? (
                <Link
                  href={`/learn/${languageSlug}/${result.nextTopic.id}`}
                  className="btn-3d-emerald text-sm"
                >
                  Start Next Level: {result.nextTopic.title}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <Link href="/dashboard" className="btn-3d-indigo text-sm">
                  <Award className="w-4 h-4" />
                  View Student Dashboard
                </Link>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-display text-xl font-bold text-indigo-950">
              Answer Explanations
            </h3>
            {result.review.map((r, idx) => (
              <div
                key={r.questionId}
                className={`kid-card p-5 border-2 ${
                  r.isCorrect ? "border-emerald-200" : "border-rose-200"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-extrabold text-indigo-500">
                      Question {idx + 1}
                    </div>
                    <div className="text-xl font-bold text-indigo-950 mt-0.5">
                      {r.promptNative}
                    </div>
                    <div className="text-sm font-bold text-indigo-900/80">
                      {r.promptEnglish}
                    </div>
                  </div>
                  {r.isCorrect ? (
                    <CheckCircle2 className="w-7 h-7 text-emerald-500 shrink-0" />
                  ) : (
                    <XCircle className="w-7 h-7 text-rose-500 shrink-0" />
                  )}
                </div>

                <div className="mt-3 text-xs font-bold space-y-1">
                  <div>
                    Your Answer:{" "}
                    <span
                      className={
                        r.isCorrect ? "text-emerald-700" : "text-rose-700"
                      }
                    >
                      {r.chosenOption}
                    </span>
                  </div>
                  {!r.isCorrect ? (
                    <div className="text-emerald-700">
                      Correct Answer: {r.correctOption}
                    </div>
                  ) : null}
                  <div className="text-indigo-900/75 pt-1">{r.explanation}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {questions.map((q, idx) => (
            <div key={q.id} className="kid-card p-6 border-2 border-indigo-100">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-pink-600 bg-pink-50 px-2.5 py-0.5 rounded-full">
                    Question {idx + 1} of {questions.length} • {q.questionType}
                  </span>
                  <div className="text-2xl font-bold text-indigo-950 mt-2">
                    {q.promptNative}
                  </div>
                  <p className="text-base font-bold text-indigo-900/85 mt-1">
                    {q.promptEnglish}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => speakText(q.promptNative, speechLangCode)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-indigo-100 text-indigo-800 text-xs font-extrabold hover:bg-indigo-200 cursor-pointer shrink-0"
                >
                  <Volume2 className="w-4 h-4" />
                  Listen
                </button>
              </div>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {q.options.map((opt) => {
                  const selected = answers[q.id] === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [q.id]: opt }))
                      }
                      className={`text-left px-4 py-3.5 rounded-2xl border-2 font-bold text-base transition-all cursor-pointer ${
                        selected
                          ? "border-indigo-600 bg-indigo-50 text-indigo-950 shadow-sm scale-[1.01]"
                          : "border-indigo-100 bg-white hover:border-indigo-300 text-indigo-900"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {error ? (
            <div className="rounded-2xl bg-rose-50 border-2 border-rose-200 px-4 py-3 text-sm font-bold text-rose-700">
              {error}
            </div>
          ) : null}

          <div className="flex items-center justify-between gap-4 pt-2">
            <span className="text-sm font-extrabold text-indigo-900/75">
              Answered {answeredCount} of {questions.length}
            </span>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="btn-3d-orange text-base"
            >
              {submitting ? "Grading..." : "Submit Mock Test & See Score"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
