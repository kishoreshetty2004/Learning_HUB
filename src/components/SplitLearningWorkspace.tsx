"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  PlayCircle,
  Sparkles,
  Tv,
  Volume2,
  VolumeX,
} from "lucide-react";
import RobotBuddyMonitor from "./RobotBuddyMonitor";
import BilingualFlashcard, { FlashcardData } from "./BilingualFlashcard";
import BarakhadiMatrix from "./BarakhadiMatrix";
import { speakText } from "@/lib/speech";

interface WorkspaceTopic {
  id: string;
  title: string;
  nativeTitle: string;
  subtitle: string;
  orderIndex: number;
  videoUrl: string;
  videoSummary: string;
  language: {
    slug: string;
    name: string;
    nativeName: string;
    speechLangCode: string;
    accentGradient: string;
    iconEmoji: string;
  };
  flashcards: FlashcardData[];
}

export default function SplitLearningWorkspace({
  topic,
  initialLessonDone,
  initialTestPassed,
  initialSpeakingStars,
  isAuthenticated,
}: {
  topic: WorkspaceTopic;
  initialLessonDone: boolean;
  initialTestPassed: boolean;
  initialSpeakingStars: number;
  isAuthenticated: boolean;
}) {
  const [lessonDone, setLessonDone] = useState(initialLessonDone);
  const [focusScore, setFocusScore] = useState<number>(100);
  const [speakingStars, setSpeakingStars] = useState<number>(
    initialSpeakingStars
  );
  const [robotReaction, setRobotReaction] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [playerMode, setPlayerMode] = useState<"chalkboard" | "video">(
    "chalkboard"
  );
  const [boardIndex, setBoardIndex] = useState(0);
  const [autoSound, setAutoSound] = useState(true);
  const [speakingLabel, setSpeakingLabel] = useState<string | null>(null);

  const activeBoardCard =
    topic.flashcards[boardIndex] ?? topic.flashcards[0];

  function playBoardCardAudio(text: string) {
    setSpeakingLabel(text);
    speakText(text, topic.language.speechLangCode);
    setTimeout(() => {
      setSpeakingLabel((prev) => (prev === text ? null : prev));
    }, 1400);
  }

  // Speak the initial letter/card automatically when opening the workspace if Auto-Sound is ON
  useEffect(() => {
    const firstCard = topic.flashcards[0];
    if (autoSound && firstCard && playerMode === "chalkboard") {
      playBoardCardAudio(firstCard.nativeText);
    }
    // Only run when topic changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topic.id]);

  function navigateCard(nextIndex: number) {
    const clamped = Math.max(
      0,
      Math.min(topic.flashcards.length - 1, nextIndex)
    );
    setBoardIndex(clamped);
    const targetCard = topic.flashcards[clamped];
    if (autoSound && targetCard) {
      playBoardCardAudio(targetCard.nativeText);
    }
  }

  function handleEarnedStars(stars: number, reaction: string) {
    setSpeakingStars((prev) => Math.max(prev, stars));
    setRobotReaction(reaction);
  }

  async function handleMarkComplete() {
    setSaveError(null);
    if (!isAuthenticated) {
      setSaveError(
        "Please Sign Up or Log In so we can save your progress and unlock your Mock Test!"
      );
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/progress/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topicId: topic.id,
          focusScore,
          speakingStars,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSaveError(data.error || "Could not save completion.");
        return;
      }
      setLessonDone(true);
      setRobotReaction(
        "Woohoo! Lesson complete! Your Mock Test is now unlocked! 🎉"
      );
    } catch {
      setSaveError("Network error while saving progress.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Top Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <Link
          href={`/languages/${topic.language.slug}`}
          className="inline-flex items-center gap-2 text-sm font-extrabold text-indigo-700 hover:text-pink-600"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to {topic.language.name} Roadmap
        </Link>

        <div className="flex items-center gap-2">
          <span className="text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-indigo-100 text-indigo-800">
            {topic.language.iconEmoji} {topic.language.name} • Level{" "}
            {topic.orderIndex}
          </span>
          {lessonDone ? (
            <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Lesson Completed
            </span>
          ) : null}
        </div>
      </div>

      {/* Centered Split-Screen Two-Panel Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT PANEL: Webcam & Animated Robot Buddy Focus Monitor */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">
          <RobotBuddyMonitor
            speakingStars={speakingStars}
            onFocusScoreChange={setFocusScore}
            robotReaction={robotReaction}
          />
        </aside>

        {/* RIGHT PANEL: Video Lesson, Bilingual Cards & Speaking Practice */}
        <section className="lg:col-span-8 space-y-6">
          {/* Topic Title Card */}
          <div
            className={`rounded-3xl bg-gradient-to-r ${topic.language.accentGradient} text-white p-6 shadow-lg`}
          >
            <h1 className="font-display text-2xl sm:text-3xl font-bold">
              {topic.title}
            </h1>
            <div className="text-lg font-bold text-white/95 mt-0.5">
              {topic.nativeTitle}
            </div>
            <p className="text-sm font-semibold text-white/90 mt-1.5">
              {topic.subtitle}
            </p>
          </div>

          {/* Video Lesson / Interactive Guided Chalkboard */}
          <div className="kid-card p-5 border-2 border-indigo-100 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold text-indigo-950 flex items-center gap-2">
                  <PlayCircle className="w-5 h-5 text-pink-600" />
                  Video &amp; Guided Lesson Session
                </h2>
                <p className="text-xs font-bold text-indigo-900/70">
                  {topic.videoSummary}
                </p>
              </div>

              <div className="inline-flex rounded-2xl bg-indigo-100 p-1">
                <button
                  type="button"
                  onClick={() => setPlayerMode("chalkboard")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                    playerMode === "chalkboard"
                      ? "bg-white text-indigo-900 shadow-sm"
                      : "text-indigo-700"
                  }`}
                >
                  ✨ Guided Chalkboard
                </button>
                <button
                  type="button"
                  onClick={() => setPlayerMode("video")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer inline-flex items-center gap-1 ${
                    playerMode === "video"
                      ? "bg-white text-indigo-900 shadow-sm"
                      : "text-indigo-700"
                  }`}
                >
                  <Tv className="w-3.5 h-3.5" /> Video Embed
                </button>
              </div>
            </div>

            {playerMode === "video" ? (
              <div className="aspect-video w-full rounded-2xl overflow-hidden bg-slate-900 border-2 border-indigo-200">
                <iframe
                  src={topic.videoUrl}
                  title={topic.title}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : activeBoardCard ? (
              <div className="rounded-2xl bg-gradient-to-br from-emerald-900 via-teal-900 to-indigo-950 text-white p-6 border-4 border-amber-400/70 shadow-inner space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-amber-300">
                  <div className="flex items-center gap-2">
                    <span>
                      CLASSROOM CHALKBOARD • CARD {boardIndex + 1} OF{" "}
                      {topic.flashcards.length}
                    </span>
                    {speakingLabel ? (
                      <span className="inline-flex items-center gap-1 bg-cyan-400/20 border border-cyan-300/60 text-cyan-200 px-2.5 py-0.5 rounded-full animate-pulse">
                        🔊 Speaking: {speakingLabel}
                      </span>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setAutoSound((prev) => !prev)}
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full cursor-pointer transition-colors ${
                        autoSound
                          ? "bg-emerald-500/90 text-white hover:bg-emerald-400"
                          : "bg-white/15 text-white/80 hover:bg-white/25"
                      }`}
                    >
                      {autoSound ? (
                        <Volume2 className="w-3.5 h-3.5" />
                      ) : (
                        <VolumeX className="w-3.5 h-3.5" />
                      )}
                      Auto-Sound: {autoSound ? "ON" : "OFF"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        playBoardCardAudio(activeBoardCard.nativeText)
                      }
                      className="inline-flex items-center gap-1.5 bg-amber-400 text-indigo-950 px-3 py-1 rounded-full hover:bg-amber-300 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> Listen Now
                    </button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-6 py-2">
                  <div className="text-center sm:text-left">
                    <div className="text-4xl sm:text-5xl font-bold text-white tracking-wide">
                      {activeBoardCard.nativeText}
                    </div>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-4 flex-1 w-full">
                    <div className="text-xs font-extrabold uppercase text-cyan-300">
                      English Pronunciation
                    </div>
                    <div className="text-lg font-bold text-white">
                      {activeBoardCard.transliteration}
                    </div>
                    <div className="text-xs font-extrabold uppercase text-emerald-300 mt-2">
                      English Meaning
                    </div>
                    <div className="text-base font-bold text-amber-200">
                      {activeBoardCard.englishMeaning}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/15">
                  <button
                    type="button"
                    disabled={boardIndex === 0}
                    onClick={() => navigateCard(boardIndex - 1)}
                    className="px-4 py-1.5 rounded-xl text-xs font-extrabold bg-white/15 hover:bg-white/25 disabled:opacity-40 cursor-pointer"
                  >
                    ← Previous
                  </button>
                  <button
                    type="button"
                    disabled={boardIndex >= topic.flashcards.length - 1}
                    onClick={() => navigateCard(boardIndex + 1)}
                    className="px-4 py-1.5 rounded-xl text-xs font-extrabold bg-amber-400 text-indigo-950 hover:bg-amber-300 disabled:opacity-40 cursor-pointer"
                  >
                    Next Card →
                  </button>
                </div>
              </div>
            ) : null}
          </div>

          {/* Bilingual Flashcards & Barakhadi Matrices */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-indigo-950">
                Bilingual Learning Cards (Native + English)
              </h2>
              <span className="text-xs font-extrabold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
                {topic.flashcards.length} Cards
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {topic.flashcards.map((card) =>
                card.itemType === "BARAKHADI_ROW" ? (
                  <BarakhadiMatrix
                    key={card.id}
                    card={card}
                    speechLangCode={topic.language.speechLangCode}
                  />
                ) : (
                  <BilingualFlashcard
                    key={card.id}
                    card={card}
                    speechLangCode={topic.language.speechLangCode}
                    onEarnedStars={handleEarnedStars}
                  />
                )
              )}
            </div>
          </div>

          {/* Complete Topic & Unlock Mock Test Footer */}
          <div className="kid-card p-6 border-2 border-emerald-200 bg-gradient-to-r from-emerald-50 via-teal-50 to-cyan-50 space-y-4">
            {saveError ? (
              <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                <p className="text-sm font-bold text-amber-950">{saveError}</p>
                <div className="flex gap-2 shrink-0">
                  <Link href="/login" className="btn-3d-white text-xs py-2 px-4">
                    Login
                  </Link>
                  <Link
                    href="/signup"
                    className="btn-3d-orange text-xs py-2 px-4"
                  >
                    Sign Up Free
                  </Link>
                </div>
              </div>
            ) : null}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-xl font-bold text-indigo-950 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-emerald-600" />
                  Finished Practicing This Topic?
                </h3>
                <p className="text-sm font-semibold text-indigo-900/75">
                  Save your progress to SQL and unlock the{" "}
                  <strong>{topic.title} Mock Test</strong>!
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={handleMarkComplete}
                  disabled={saving}
                  className={lessonDone ? "btn-3d-white text-sm" : "btn-3d-emerald text-sm"}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {saving
                    ? "Saving..."
                    : lessonDone
                    ? "Lesson Saved ✓"
                    : "Mark Topic Complete"}
                </button>

                {lessonDone && isAuthenticated ? (
                  <Link
                    href={`/test/${topic.id}`}
                    className="btn-3d-orange text-sm"
                  >
                    <ClipboardCheck className="w-4 h-4" />
                    {initialTestPassed
                      ? "Retake Mock Test →"
                      : "Start Mock Test →"}
                  </Link>
                ) : null}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
