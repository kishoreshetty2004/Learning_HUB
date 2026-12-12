"use client";

import { useState } from "react";
import { Volume2 } from "lucide-react";
import { speakText } from "@/lib/speech";
import type { FlashcardData } from "./BilingualFlashcard";

export default function BarakhadiMatrix({
  card,
  speechLangCode,
}: {
  card: FlashcardData;
  speechLangCode: string;
}) {
  const nativeSyllables = card.nativeText
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const translitSyllables = card.transliteration
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  function playSyllable(syllable: string, idx: number) {
    setActiveIndex(idx);
    speakText(syllable, speechLangCode, 0.78);
    setTimeout(() => setActiveIndex(null), 700);
  }

  return (
    <div className="kid-card p-5 border-2 border-pink-200 bg-gradient-to-br from-white to-pink-50/50 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-pink-700 bg-pink-100 px-2.5 py-0.5 rounded-full">
            Interactive Syllable Matrix
          </span>
          <h3 className="font-display text-lg font-bold text-indigo-950 mt-1">
            {card.englishMeaning}
          </h3>
          {card.exampleNative ? (
            <p className="text-xs font-bold text-indigo-800/80 mt-0.5">
              Examples: {card.exampleNative} ({card.exampleTranslit}) —{" "}
              {card.exampleEnglish}
            </p>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => speakText(nativeSyllables.join(", "), speechLangCode, 0.72)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold bg-pink-600 text-white hover:bg-pink-700 cursor-pointer shrink-0"
        >
          <Volume2 className="w-4 h-4" />
          Listen Full Row
        </button>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
        {nativeSyllables.map((syl, idx) => {
          const eng = translitSyllables[idx] ?? "";
          const active = activeIndex === idx;
          return (
            <button
              key={`${syl}-${idx}`}
              type="button"
              onClick={() => playSyllable(syl, idx)}
              className={`rounded-2xl p-2.5 border-2 text-center transition-all cursor-pointer ${
                active
                  ? "bg-gradient-to-br from-pink-500 to-orange-500 text-white border-pink-600 scale-105 shadow-md"
                  : "bg-white border-pink-200 hover:border-pink-400 hover:-translate-y-0.5 text-indigo-950 shadow-sm"
              }`}
            >
              <div className="text-2xl font-bold leading-tight">{syl}</div>
              <div
                className={`text-xs font-extrabold mt-0.5 ${
                  active ? "text-white" : "text-pink-600"
                }`}
              >
                {eng}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
