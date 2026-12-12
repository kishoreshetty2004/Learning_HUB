import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import HeroFloatingLetters from "@/components/HeroFloatingLetters";
import LanguageCard, { LanguageSummary } from "@/components/LanguageCard";
import {
  Award,
  Bot,
  Camera,
  CheckCircle2,
  LogIn,
  Mic,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Volume2,
} from "lucide-react";

export const dynamic = "force-dynamic";

const SAMPLE_PREVIEWS: Record<
  string,
  { sampleNative: string; sampleEnglish: string }
> = {
  hindi: {
    sampleNative: "क का कि की • कमल",
    sampleEnglish: "ka kaa ki kee • Kamal (Lotus)",
  },
  kannada: {
    sampleNative: "ಅ ಆ ಇ • ಕಮಲ",
    sampleEnglish: "a aa i • Kamala (Lotus)",
  },
  sanskrit: {
    sampleNative: "बालकः • अहं पठामि",
    sampleEnglish: "Baalakah (Boy) • I study",
  },
  malayalam: {
    sampleNative: "അ ആ • മരം",
    sampleEnglish: "a aa • Maram (Tree)",
  },
  english: {
    sampleNative: "C-A-T • School",
    sampleEnglish: "Phonics • Sight Words",
  },
};

export default async function HomePage() {
  const user = await getCurrentUser();

  // Basic, clean Homepage before login — all full curriculum data appears after login
  if (!user) {
    return (
      <section className="relative min-h-[calc(100vh-12rem)] flex items-center justify-center px-4 py-16">
        <div className="max-w-2xl w-full text-center kid-card p-8 sm:p-12 border-2 border-indigo-100">
          <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-orange-500 via-pink-500 to-indigo-600 text-white text-4xl font-bold flex items-center justify-center shadow-lg mb-5">
            अ
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-indigo-950 leading-tight">
            Welcome to{" "}
            <span className="bg-gradient-to-r from-orange-500 via-pink-500 to-purple-600 bg-clip-text text-transparent">
              Learning_HUB
            </span>
          </h1>
          <p className="mt-4 text-base sm:text-lg font-semibold text-indigo-900/75 max-w-lg mx-auto">
            Your colorful multi-language school learning hub. Log in to access
            your lessons, Robot Buddy focus monitor, and mock tests.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link href="/login" className="btn-3d-indigo text-lg px-8">
              <LogIn className="w-5 h-5" />
              Student Login
            </Link>
            <Link href="/signup" className="btn-3d-orange text-lg px-8">
              <Sparkles className="w-5 h-5" />
              Sign Up Free
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const [languages, passedRows] = await Promise.all([
    prisma.language.findMany({
      orderBy: { sortOrder: "asc" },
      include: {
        topics: { select: { id: true } },
      },
    }),
    prisma.studentProgress.findMany({
      where: { userId: user.id, testPassed: true },
      select: { topicId: true },
    }),
  ]);

  const passedSet = new Set(passedRows.map((p) => p.topicId));

  const languageCards: LanguageSummary[] = languages.map((lang) => {
    const sample = SAMPLE_PREVIEWS[lang.slug] ?? {
      sampleNative: lang.nativeName,
      sampleEnglish: lang.name,
    };
    return {
      slug: lang.slug,
      name: lang.name,
      nativeName: lang.nativeName,
      description: lang.description,
      accentGradient: lang.accentGradient,
      iconEmoji: lang.iconEmoji,
      totalTopics: lang.topics.length,
      completedTopics: lang.topics.filter((t) => passedSet.has(t.id)).length,
      sampleNative: sample.sampleNative,
      sampleEnglish: sample.sampleEnglish,
    };
  });

  return (
    <div className="pb-12">
      {/* HERO SECTION (Authenticated Student View) */}
      <section className="relative pt-10 pb-16 sm:pt-16 sm:pb-20 overflow-hidden">
        <HeroFloatingLetters />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-white/90 border-2 border-amber-300 shadow-sm px-4 py-1.5 rounded-full text-sm font-extrabold text-amber-800 mb-6 animate-pop-in">
              <Sparkles className="w-4 h-4 text-orange-500" />
              <span>School-Ready Curriculum • Basic to Pro • Ages 5–14</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-indigo-950 leading-[1.12]">
              Learn Hindi &amp; Indian Languages from{" "}
              <span className="bg-gradient-to-r from-orange-500 via-pink-500 to-purple-600 bg-clip-text text-transparent">
                Varnamala to Pro!
              </span>
            </h1>

            <p className="mt-5 text-lg sm:text-xl text-indigo-900/80 font-semibold max-w-3xl mx-auto leading-relaxed">
              Master <strong>Hindi, Kannada, Sanskrit, Malayalam, and English</strong>{" "}
              step-by-step with side-by-side English meanings, video lessons, a
              friendly <strong>Robot Buddy</strong> focus monitor, speaking
              stars, and school mock tests.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link href="/dashboard" className="btn-3d-orange text-lg">
                <Sparkles className="w-5 h-5" />
                Go to {user.displayName}&apos;s Dashboard
              </Link>
              <Link href="/languages/hindi" className="btn-3d-indigo text-lg">
                <PlayCircle className="w-5 h-5" />
                Continue Hindi Track
              </Link>
            </div>
          </div>

          {/* Interactive Bilingual Showcase Strip */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-5 max-w-5xl mx-auto">
            <div className="kid-card p-5 border-2 border-orange-200 bg-gradient-to-br from-white to-orange-50/80">
              <div className="text-xs font-extrabold uppercase tracking-wider text-orange-600 mb-2">
                1. Varnamala Letter Card
              </div>
              <div className="flex items-center justify-between gap-3">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 text-white font-bold text-4xl flex items-center justify-center shadow-md">
                  अ
                </div>
                <div className="flex-1">
                  <div className="text-lg font-extrabold text-indigo-950">
                    अ — <span className="text-orange-600">a</span>
                  </div>
                  <div className="text-sm font-bold text-indigo-800/80">
                    अनार (Anaar) — Pomegranate
                  </div>
                </div>
              </div>
            </div>

            <div className="kid-card p-5 border-2 border-pink-200 bg-gradient-to-br from-white to-pink-50/80">
              <div className="text-xs font-extrabold uppercase tracking-wider text-pink-600 mb-2">
                2. Barakhadi Syllable Row
              </div>
              <div className="grid grid-cols-4 gap-2 text-center">
                {[
                  ["क", "ka"],
                  ["का", "kaa"],
                  ["कि", "ki"],
                  ["की", "kee"],
                ].map(([n, t]) => (
                  <div
                    key={n}
                    className="rounded-xl bg-white border border-pink-200 py-1.5 shadow-sm"
                  >
                    <div className="text-xl font-bold text-indigo-950">{n}</div>
                    <div className="text-xs font-extrabold text-pink-600">
                      {t}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="kid-card p-5 border-2 border-emerald-200 bg-gradient-to-br from-white to-emerald-50/80">
              <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 mb-2">
                3. Word Building Card
              </div>
              <div className="flex items-center justify-between gap-3">
                <div className="px-4 py-3 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white font-bold text-2xl shadow-md">
                  कमल
                </div>
                <div className="flex-1">
                  <div className="text-lg font-extrabold text-indigo-950">
                    Kamal
                  </div>
                  <div className="text-sm font-bold text-emerald-700">
                    Meaning: Lotus 🪷
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5 LANGUAGES INTERACTIVE CARDS */}
      <section id="languages" className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="text-center mb-10">
          <span className="inline-block text-xs font-extrabold uppercase tracking-widest text-indigo-600 bg-indigo-100 px-4 py-1.5 rounded-full mb-3">
            5 Structured School Tracks
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-indigo-950">
            Pick a Language to Start Your Adventure!
          </h2>
          <p className="text-indigo-900/75 font-semibold mt-2 max-w-2xl mx-auto">
            Every single letter, syllable, word, and sentence displays English
            pronunciation and meaning right beside the native script.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {languageCards.map((lang) => (
            <LanguageCard key={lang.slug} lang={lang} />
          ))}
        </div>
      </section>

      {/* HOW IT WORKS VISUAL SECTION */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
        <div className="kid-card p-8 sm:p-10 bg-gradient-to-br from-indigo-950 via-indigo-900 to-purple-900 text-white border-0 shadow-2xl">
          <div className="text-center mb-10">
            <h2 className="font-display text-3xl sm:text-4xl font-bold">
              How Learning_HUB Works
            </h2>
            <p className="text-indigo-200 font-semibold mt-2">
              Three fun steps from absolute beginner to school exam champion!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 p-6">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white mb-4 shadow-lg">
                <PlayCircle className="w-8 h-8" />
              </div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                Step 1
              </div>
              <h3 className="font-display text-xl font-bold mt-1">
                Watch Video &amp; Bilingual Cards
              </h3>
              <p className="text-sm text-indigo-100/90 mt-2 leading-relaxed">
                Watch the guided video lesson and hear each native + English
                flashcard automatically or with{" "}
                <strong className="text-white inline-flex items-center gap-1">
                  <Volume2 className="w-3.5 h-3.5" /> Listen
                </strong>
                .
              </p>
            </div>

            <div className="rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 p-6">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center text-white mb-4 shadow-lg">
                <Bot className="w-8 h-8" />
              </div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-cyan-300">
                Step 2
              </div>
              <h3 className="font-display text-xl font-bold mt-1">
                Practice with Robot Buddy
              </h3>
              <p className="text-sm text-indigo-100/90 mt-2 leading-relaxed">
                Our split-screen{" "}
                <strong className="text-white inline-flex items-center gap-1">
                  <Camera className="w-3.5 h-3.5" /> Camera Focus Buddy
                </strong>{" "}
                keeps you cheering, and{" "}
                <strong className="text-white inline-flex items-center gap-1">
                  <Mic className="w-3.5 h-3.5" /> Tap to Speak
                </strong>{" "}
                awards shiny stars!
              </p>
            </div>

            <div className="rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 p-6">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white mb-4 shadow-lg">
                <Award className="w-8 h-8" />
              </div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">
                Step 3
              </div>
              <h3 className="font-display text-xl font-bold mt-1">
                Pass Mock Test &amp; Level Up
              </h3>
              <p className="text-sm text-indigo-100/90 mt-2 leading-relaxed">
                Take the topic-wise school Mock Test, get instant grades saved to
                your personal Student ID, and unlock the next level!
              </p>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-white/15 flex flex-wrap items-center justify-center gap-6 text-sm font-semibold text-indigo-100">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              Privacy-first: Webcam AI runs locally on device
            </span>
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-amber-400" />
              Separate SQL accounts for every child
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
