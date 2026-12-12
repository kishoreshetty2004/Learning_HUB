"use client";

import { useState } from "react";
import { Check, Mic, MicOff, Star, Volume2 } from "lucide-react";
import { scorePronunciation, speakText } from "@/lib/speech";

export interface FlashcardData {
  id: string;
  itemType: string;
  nativeText: string;
  transliteration: string;
  englishMeaning: string;
  exampleNative: string | null;
  exampleTranslit: string | null;
  exampleEnglish: string | null;
}

export default function BilingualFlashcard({
  card,
  speechLangCode,
  onEarnedStars,
}: {
  card: FlashcardData;
  speechLangCode: string;
  onEarnedStars: (stars: number, reaction: string) => void;
}) {
  const [speakingActive, setSpeakingActive] = useState(false);
  const [listeningNow, setListeningNow] = useState(false);
  const [stars, setStars] = useState<number>(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [heardText, setHeardText] = useState<string | null>(null);
  const [sttSupported, setSttSupported] = useState<boolean>(true);

  function handleListen(text: string) {
    setSpeakingActive(true);
    speakText(text, speechLangCode);
    setTimeout(() => setSpeakingActive(false), 900);
  }

  function handleTapToSpeak() {
    if (typeof window === "undefined") return;
    const SpeechRec =
      (
        window as unknown as {
          SpeechRecognition?: new () => SpeechRecognitionLike;
          webkitSpeechRecognition?: new () => SpeechRecognitionLike;
        }
      ).SpeechRecognition ||
      (
        window as unknown as {
          webkitSpeechRecognition?: new () => SpeechRecognitionLike;
        }
      ).webkitSpeechRecognition;

    if (!SpeechRec) {
      setSttSupported(false);
      setFeedback(
        "Voice mic isn't built into this browser—use Listen & tap 'I Read It Aloud!' below!"
      );
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang =
      speechLangCode === "sa-IN" ? "hi-IN" : speechLangCode || "hi-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setListeningNow(true);
    setFeedback("Listening... read the card aloud! 🎤");

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      const transcript = event.results?.[0]?.[0]?.transcript ?? "";
      setHeardText(transcript);
      const result = scorePronunciation(
        transcript,
        card.nativeText,
        card.transliteration
      );
      setStars(result.stars);
      setFeedback(result.feedback);
      setListeningNow(false);
      onEarnedStars(result.stars, result.feedback);
    };

    recognition.onerror = () => {
      setListeningNow(false);
      setFeedback("Couldn't hear clearly — tap the mic and try once more!");
    };

    recognition.onend = () => {
      setListeningNow(false);
    };

    try {
      recognition.start();
    } catch {
      setListeningNow(false);
      setFeedback("Mic busy — wait a moment and tap again!");
    }
  }

  function handleSelfPractice() {
    setStars(3);
    const msg = "Awesome reading aloud! Robot Buddy awards you 3 stars! 🌟";
    setFeedback(msg);
    onEarnedStars(3, msg);
  }

  return (
    <div className="kid-card p-5 border-2 border-indigo-100 hover:border-pink-300 flex flex-col justify-between gap-4 bg-white">
      {/* Side-by-Side Native Script + English Pronunciation & Meaning */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="min-w-[115px] rounded-2xl bg-gradient-to-br from-orange-500 via-pink-500 to-purple-600 text-white px-4 py-4 text-center shadow-md shrink-0">
          <div className="text-3xl sm:text-4xl font-bold leading-snug break-words">
            {card.nativeText}
          </div>
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-white/85 mt-1">
            {card.itemType}
          </div>
        </div>

        <div className="flex-1 space-y-1.5">
          <div className="inline-block text-xs font-extrabold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full">
            Pronunciation: {card.transliteration}
          </div>
          <h3 className="font-display text-xl font-bold text-indigo-950">
            {card.englishMeaning}
          </h3>

          {card.exampleNative ? (
            <div className="mt-2 rounded-xl bg-amber-50/90 border border-amber-200 px-3 py-2 text-xs sm:text-sm">
              <div className="font-bold text-indigo-950 flex items-center justify-between gap-2">
                <span>
                  {card.exampleNative} —{" "}
                  <span className="text-orange-700">
                    {card.exampleTranslit}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => handleListen(card.exampleNative!)}
                  className="text-xs font-extrabold text-orange-700 hover:underline shrink-0 cursor-pointer"
                >
                  🔊 Hear word
                </button>
              </div>
              {card.exampleEnglish ? (
                <div className="text-xs font-bold text-amber-900/80 mt-0.5">
                  English: {card.exampleEnglish}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      {/* Listen + Tap to Speak Practice Bar */}
      <div className="pt-3 border-t border-indigo-100 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleListen(card.nativeText)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
              speakingActive
                ? "bg-indigo-600 text-white scale-105"
                : "bg-indigo-100 text-indigo-800 hover:bg-indigo-200"
            }`}
          >
            <Volume2 className="w-4 h-4" />
            Listen
          </button>

          {sttSupported ? (
            <button
              type="button"
              onClick={handleTapToSpeak}
              disabled={listeningNow}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                listeningNow
                  ? "bg-rose-500 text-white animate-pulse"
                  : "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
              }`}
            >
              {listeningNow ? (
                <MicOff className="w-4 h-4" />
              ) : (
                <Mic className="w-4 h-4" />
              )}
              {listeningNow ? "Listening..." : "Tap to Speak"}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSelfPractice}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold bg-emerald-100 text-emerald-800 hover:bg-emerald-200 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              I Read It Aloud!
            </button>
          )}
        </div>

        {stars > 0 ? (
          <div className="flex items-center gap-0.5 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-xl">
            {[1, 2, 3].map((n) => (
              <Star
                key={n}
                className={`w-4 h-4 ${
                  n <= stars
                    ? "fill-amber-400 text-amber-500"
                    : "text-amber-200"
                }`}
              />
            ))}
          </div>
        ) : null}
      </div>

      {feedback ? (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-900">
          {heardText ? (
            <span className="block text-indigo-700 mb-0.5">
              Heard: &ldquo;{heardText}&rdquo;
            </span>
          ) : null}
          {feedback}
        </div>
      ) : null}
    </div>
  );
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}
